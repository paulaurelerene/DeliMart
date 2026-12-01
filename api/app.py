"""Deli-Mart storefront Flask API (no payment processing).

Requires a configured database, environment variables, and a CA certificate.
Existing tables: products, inventory, categories, customers, orders, orderdetails.
The customers table must have CustomerID and supported customer identity columns.
"""
import os
import re
import secrets
import hashlib
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from functools import wraps
from pathlib import Path

import mysql.connector
from flask import Flask, jsonify, request, g
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')
app = Flask(__name__)
origins = [x.strip() for x in os.getenv('FRONTEND_ORIGINS', '').split(',') if x.strip()]
if origins:
    CORS(app, resources={r'/api/*': {'origins': origins}}, allow_headers=['Content-Type', 'Authorization'])


def db_connect():
    ca = os.getenv('DB_SSL_CA', 'ca.pem')
    ca = ca if os.path.isabs(ca) else str(BASE_DIR / ca)
    return mysql.connector.connect(
        host=os.environ['DB_HOST'], port=int(os.environ['DB_PORT']),
        user=os.environ['DB_USER'], password=os.environ['DB_PASSWORD'],
        database=os.environ['DB_NAME'], ssl_ca=ca, ssl_verify_cert=True,
        autocommit=False,
    )


def json_safe(value):
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (datetime,)):
        return value.isoformat()
    if isinstance(value, dict):
        return {k: json_safe(v) for k, v in value.items()}
    if isinstance(value, list):
        return [json_safe(v) for v in value]
    return value


def reply(data, status=200):
    return jsonify(json_safe(data)), status


def require_json():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ValueError('Send a JSON object')
    return data


def whole(value, name, minimum=1):
    if isinstance(value, bool) or not re.fullmatch(r'\d+', str(value or '')):
        raise ValueError(f'{name} must be an integer')
    result = int(value)
    if result < minimum:
        raise ValueError(f'{name} must be at least {minimum}')
    return result


def token_hash(token):
    return hashlib.sha256(token.encode('utf-8')).hexdigest()


def authenticated(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        header = request.headers.get('Authorization', '')
        if not header.startswith('Bearer '):
            return reply({'error': 'Sign in required'}, 401)
        conn = db_connect()
        try:
            cur = conn.cursor(dictionary=True)
            cur.execute('''SELECT s.CustomerID, a.Email FROM shop_sessions s
                           JOIN shop_accounts a ON a.CustomerID=s.CustomerID
                           WHERE s.TokenHash=%s AND s.ExpiresAt > UTC_TIMESTAMP()''',
                        (token_hash(header[7:]),))
            g.customer = cur.fetchone()
            cur.close()
            if not g.customer:
                return reply({'error': 'Session expired or invalid'}, 401)
        finally:
            conn.close()
        return fn(*args, **kwargs)
    return wrapped


@app.errorhandler(ValueError)
def invalid_request(error):
    return reply({'error': str(error)}, 400)


@app.errorhandler(mysql.connector.Error)
def db_error(error):
    app.logger.exception('Database operation failed')
    return reply({'error': 'Database error. Check server logs and table setup.'}, 500)


@app.get('/')
def home():
    return reply({'service': 'Deli-Mart API', 'status': 'online'})


# PUBLIC CATALOG
@app.get('/api/categories')
def categories():
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('SELECT * FROM categories')
        return reply(cur.fetchall())
    finally:
        conn.close()


@app.get('/api/products')
def products():
    clauses = ['p.IsActive=1']
    args = []
    if request.args.get('search'):
        clauses.append('(p.ProductName LIKE %s OR p.Description LIKE %s)')
        term = '%' + request.args['search'].strip()[:100] + '%'
        args += [term, term]
    if request.args.get('category'):
        clauses.append('p.CategoryID=%s')
        args.append(whole(request.args['category'], 'category'))
    sql = '''SELECT p.ProductID, p.CategoryID, p.ProductName, p.Description,
                    p.Price, p.SKU, p.Brand, p.Unit, p.ImageURL,
                    COALESCE(i.Quantity,0) AS Quantity
             FROM products p LEFT JOIN inventory i ON i.ProductID=p.ProductID
             WHERE ''' + ' AND '.join(clauses) + ' ORDER BY p.ProductName LIMIT 250'
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute(sql, args)
        return reply(cur.fetchall())
    finally:
        conn.close()


@app.get('/api/products/<int:product_id>')
def product_details(product_id):
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('''SELECT p.ProductID,p.CategoryID,p.ProductName,p.Description,
                       p.Price,p.Brand,p.Unit,p.ImageURL,COALESCE(i.Quantity,0) AS Quantity
                       FROM products p LEFT JOIN inventory i ON i.ProductID=p.ProductID
                       WHERE p.ProductID=%s AND p.IsActive=1''', (product_id,))
        row = cur.fetchone()
        return reply(row) if row else reply({'error': 'Product not found'}, 404)
    finally:
        conn.close()


# REGISTRATION: Customer schema field mapping.
# Customers have CustomerID, FirstName, LastName, Email and optional contact fields.
def insert_customer(cur, email, data):
    cur.execute('SHOW COLUMNS FROM customers')
    columns = cur.fetchall()   # Field, Type, Null, Key, Default, Extra
    mapping = {
        'email': email,
        'customername': data.get('name') or email.split('@')[0],
        'fullname': data.get('name') or email.split('@')[0],
        'firstname': (data.get('first_name') or (data.get('name') or 'Customer').split(' ')[0]).strip(),
        'lastname': (data.get('last_name') or ' '.join((data.get('name') or '').split(' ')[1:]) or 'Customer').strip(),
        'phone': data.get('phone'),
        'phonenumber': data.get('phone'),
        'address': data.get('address'),
        'city': data.get('city'),
        'state': data.get('state'),
        'zipcode': data.get('zip'),
        'postalcode': data.get('zip'),
    }
    fields, values = [], []
    for name, datatype, nullable, key, default, extra in columns:
        if name.lower() == 'customerid' or 'auto_increment' in extra.lower():
            continue
        normal = re.sub(r'[^a-z0-9]', '', name.lower())
        if normal in mapping:
            value = mapping[normal]
            if value is None and nullable == 'NO' and default is None:
                raise ValueError(f'Customer registration requires {name}')
            if value is not None:
                fields.append(name)
                values.append(value)
        elif nullable == 'NO' and default is None and 'generated' not in extra.lower():
            raise ValueError(f'Unsupported required customers column: {name}. Adapt insert_customer().')
    if not fields:
        raise ValueError('Cannot map columns in customers table')
    names = ', '.join('`' + f + '`' for f in fields)
    placeholders = ', '.join(['%s'] * len(fields))
    cur.execute(f'INSERT INTO customers ({names}) VALUES ({placeholders})', values)
    return cur.lastrowid


@app.post('/api/auth/register')
def register():
    data = require_json()
    email = str(data.get('email', '')).strip().lower()
    password = data.get('password', '')
    if len(email) > 254 or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', email):
        raise ValueError('Valid email is required')
    if not isinstance(password, str) or len(password) < 12 or len(password) > 128:
        raise ValueError('Password must be 12 to 128 characters')
    if password != data.get('confirm_password', password):
        raise ValueError('Passwords do not match')
    conn = db_connect()
    try:
        cur = conn.cursor()
        cur.execute('SELECT CustomerID FROM shop_accounts WHERE Email=%s', (email,))
        if cur.fetchone():
            return reply({'error': 'Email already registered'}, 409)
        customer_id = insert_customer(cur, email, data)
        cur.execute('INSERT INTO shop_accounts (CustomerID,Email,PasswordHash) VALUES (%s,%s,%s)',
                    (customer_id, email, generate_password_hash(password)))
        conn.commit()
        return reply({'message': 'Account created. Please sign in.'}, 201)
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


@app.post('/api/auth/login')
def login():
    data = require_json()
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('SELECT CustomerID,PasswordHash FROM shop_accounts WHERE Email=%s',
                    (str(data.get('email', '')).strip().lower(),))
        account = cur.fetchone()
        if not account or not check_password_hash(account['PasswordHash'], str(data.get('password', ''))):
            return reply({'error': 'Invalid email or password'}, 401)
        token = secrets.token_urlsafe(40)
        cur.execute('''INSERT INTO shop_sessions (TokenHash,CustomerID,ExpiresAt)
                       VALUES (%s,%s,UTC_TIMESTAMP() + INTERVAL 7 DAY)''',
                    (token_hash(token), account['CustomerID']))
        conn.commit()
        return reply({'token': token, 'token_type': 'Bearer', 'expires_in': 604800})
    finally:
        conn.close()


@app.post('/api/auth/logout')
@authenticated
def logout():
    conn = db_connect()
    try:
        cur = conn.cursor()
        cur.execute('DELETE FROM shop_sessions WHERE TokenHash=%s',
                    (token_hash(request.headers['Authorization'][7:]),))
        conn.commit()
        return reply({'message': 'Signed out'})
    finally:
        conn.close()


PROFILE_COLUMNS = {
    'first_name': ('FirstName', 50, True),
    'last_name': ('LastName', 50, True),
    'email': ('Email', 150, True),
    'phone': ('Phone', 20, False),
    'address': ('Address', 255, False),
    'city': ('City', 100, False),
    'state': ('State', 50, False),
    'zip': ('ZipCode', 10, False),
}


def read_customer_profile(cur, customer_id):
    cur.execute('''SELECT c.CustomerID, c.FirstName, c.LastName,
                         a.Email AS Email, c.Phone, c.Address, c.City,
                         c.State, c.ZipCode, c.CreatedAt
                  FROM customers c JOIN shop_accounts a
                    ON a.CustomerID = c.CustomerID
                  WHERE c.CustomerID=%s''', (customer_id,))
    return cur.fetchone()


@app.get('/api/me')
@authenticated
def profile():
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        customer = read_customer_profile(cur, g.customer['CustomerID'])
        return reply(customer) if customer else reply({'error': 'Profile not found'}, 404)
    finally:
        conn.close()


@app.patch('/api/me')
@authenticated
def update_profile():
    data = require_json()
    changes = {}
    for key, (column, limit, required) in PROFILE_COLUMNS.items():
        if key not in data:
            continue
        value = data[key]
        if not isinstance(value, str):
            raise ValueError(f'Invalid {key}')
        value = value.strip()
        if len(value) > limit or (required and not value):
            raise ValueError(f'Invalid {key}: maximum {limit} characters')
        if key == 'email':
            value = value.lower()
            if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', value):
                raise ValueError('Valid email is required')
        changes[column] = value or None
    if not changes:
        raise ValueError('No profile fields supplied')
    customer_id = g.customer['CustomerID']
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('SELECT Email,PasswordHash FROM shop_accounts WHERE CustomerID=%s FOR UPDATE',
                    (customer_id,))
        account = cur.fetchone()
        if not account:
            return reply({'error': 'Profile not found'}, 404)
        email = changes.get('Email', account['Email'])
        if email != account['Email']:
            password = data.get('current_password')
            if not isinstance(password, str) or len(password) > 128 or not check_password_hash(account['PasswordHash'], password):
                return reply({'error': 'Enter your current password to change your email.'}, 400)
            cur.execute('UPDATE shop_accounts SET Email=%s WHERE CustomerID=%s', (email, customer_id))
            # Revoke other sessions after a change to the login identifier.
            cur.execute('DELETE FROM shop_sessions WHERE CustomerID=%s AND TokenHash<>%s',
                        (customer_id, token_hash(request.headers['Authorization'][7:])))
        assignments = ', '.join(f'`{column}`=%s' for column in changes)
        cur.execute(f'UPDATE customers SET {assignments} WHERE CustomerID=%s',
                    (*changes.values(), customer_id))
        customer = read_customer_profile(cur, customer_id)
        conn.commit()
        return reply(customer)
    except mysql.connector.Error as error:
        conn.rollback()
        if error.errno == 1062:
            return reply({'error': 'This email is already in use.'}, 409)
        raise
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


# SERVER-SIDE CART
@app.get('/api/cart')
@authenticated
def get_cart():
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('''SELECT c.ProductID,p.ProductName,p.Price,p.ImageURL,c.Quantity,
                              COALESCE(i.Quantity,0) AS Available
                       FROM shop_cart c JOIN products p ON p.ProductID=c.ProductID
                       LEFT JOIN inventory i ON i.ProductID=p.ProductID
                       WHERE c.CustomerID=%s AND p.IsActive=1''', (g.customer['CustomerID'],))
        return reply(cur.fetchall())
    finally:
        conn.close()


@app.post('/api/cart/items')
@authenticated
def add_cart_item():
    data = require_json()
    product_id = whole(data.get('ProductID'), 'ProductID')
    quantity = whole(data.get('Quantity', 1), 'Quantity')
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('''SELECT p.ProductID FROM products p WHERE ProductID=%s AND IsActive=1''',
                    (product_id,))
        if not cur.fetchone():
            return reply({'error': 'Product not found'}, 404)
        cur.execute('''INSERT INTO shop_cart (CustomerID,ProductID,Quantity) VALUES (%s,%s,%s)
                       ON DUPLICATE KEY UPDATE Quantity=Quantity+VALUES(Quantity)''',
                    (g.customer['CustomerID'], product_id, quantity))
        conn.commit()
        return reply({'message': 'Added to cart'}, 201)
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


@app.patch('/api/cart/items/<int:product_id>')
@authenticated
def change_cart_item(product_id):
    data = require_json()
    quantity = whole(data.get('Quantity'), 'Quantity')
    conn = db_connect()
    try:
        cur = conn.cursor()
        cur.execute('UPDATE shop_cart SET Quantity=%s WHERE CustomerID=%s AND ProductID=%s',
                    (quantity, g.customer['CustomerID'], product_id))
        conn.commit()
        return reply({'message': 'Cart updated'}) if cur.rowcount else reply({'error': 'Not in cart'}, 404)
    finally:
        conn.close()


@app.delete('/api/cart/items/<int:product_id>')
@authenticated
def remove_cart_item(product_id):
    conn = db_connect()
    try:
        cur = conn.cursor()
        cur.execute('DELETE FROM shop_cart WHERE CustomerID=%s AND ProductID=%s',
                    (g.customer['CustomerID'], product_id))
        conn.commit()
        return reply({'message': 'Item removed'})
    finally:
        conn.close()


def cart_rows(cur, customer_id, lock=False):
    # Lock inventory before stock checks during order placement.
    cur.execute('SELECT ProductID,Quantity FROM shop_cart WHERE CustomerID=%s ORDER BY ProductID',
                (customer_id,))
    items = cur.fetchall()
    if not items:
        raise ValueError('Your cart is empty')
    result = []
    for item in items:
        cur.execute('''SELECT p.ProductID,p.ProductName,p.Price,p.IsActive,
                              COALESCE(i.Quantity,0) AS Available
                       FROM products p LEFT JOIN inventory i ON i.ProductID=p.ProductID
                       WHERE p.ProductID=%s''' + (' FOR UPDATE' if lock else ''),
                    (item['ProductID'],))
        product = cur.fetchone()
        if not product or not product['IsActive'] or product['Available'] < item['Quantity']:
            raise ValueError(f'Product {item["ProductID"]} is unavailable or has insufficient stock')
        result.append({'ProductID': item['ProductID'], 'ProductName': product['ProductName'],
                       'Quantity': item['Quantity'], 'UnitPrice': product['Price'],
                       'Subtotal': product['Price'] * item['Quantity']})
    return result


@app.post('/api/checkout/quote')
@authenticated
def checkout_quote():
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        items = cart_rows(cur, g.customer['CustomerID'])
        return reply({'items': items, 'total': sum((i['Subtotal'] for i in items), Decimal('0')),
                      'payment_required': False, 'note': 'No payment processed; shipping/tax not included.'})
    finally:
        conn.close()


@app.post('/api/orders')
@authenticated
def place_order():
    data = require_json()
    address = str(data.get('ShippingAddress', '')).strip()
    if not address or len(address) > 255:
        raise ValueError('ShippingAddress is required (maximum 255 characters)')
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        items = cart_rows(cur, g.customer['CustomerID'], lock=True)
        total = sum((i['Subtotal'] for i in items), Decimal('0'))
        cur.execute('''INSERT INTO orders (CustomerID,TotalAmount,Status,OrderType,ShippingAddress)
                       VALUES (%s,%s,%s,%s,%s)''',
                    (g.customer['CustomerID'], total, 'Pending', 'Online', address))
        order_id = cur.lastrowid
        for item in items:
            cur.execute('''INSERT INTO orderdetails
                           (OrderID,ProductID,Quantity,UnitPrice,Subtotal)
                           VALUES (%s,%s,%s,%s,%s)''',
                        (order_id, item['ProductID'], item['Quantity'],
                         item['UnitPrice'], item['Subtotal']))
            cur.execute('''UPDATE inventory SET Quantity=Quantity-%s
                           WHERE ProductID=%s AND Quantity >= %s''',
                        (item['Quantity'], item['ProductID'], item['Quantity']))
            if cur.rowcount != 1:
                raise ValueError('Insufficient stock: please refresh cart')
        cur.execute('DELETE FROM shop_cart WHERE CustomerID=%s', (g.customer['CustomerID'],))
        conn.commit()
        return reply({'OrderID': order_id, 'Status': 'Pending', 'TotalAmount': total,
                      'message': 'Order placed. No payment collected.'}, 201)
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


# CUSTOMER ORDER HISTORY: never expose all customers' orders publicly.
@app.get('/api/my/orders')
@authenticated
def my_orders():
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('''SELECT OrderID,OrderDate,TotalAmount,Status,OrderType,ShippingAddress
                       FROM orders WHERE CustomerID=%s ORDER BY OrderDate DESC,OrderID DESC''',
                    (g.customer['CustomerID'],))
        return reply(cur.fetchall())
    finally:
        conn.close()


@app.get('/api/my/orders/<int:order_id>')
@authenticated
def my_order_details(order_id):
    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        cur.execute('''SELECT OrderID,OrderDate,TotalAmount,Status,OrderType,ShippingAddress
                       FROM orders WHERE OrderID=%s AND CustomerID=%s''',
                    (order_id, g.customer['CustomerID']))
        order = cur.fetchone()
        if not order:
            return reply({'error': 'Order not found'}, 404)
        cur.execute('''SELECT d.ProductID,p.ProductName,d.Quantity,d.UnitPrice,d.Subtotal
                       FROM orderdetails d JOIN products p ON p.ProductID=d.ProductID
                       WHERE d.OrderID=%s''', (order_id,))
        order['items'] = cur.fetchall()
        return reply(order)
    finally:
        conn.close()


# Existing employee dashboard: protect it from public customer access.
# Do not expose admin inventory, all-orders, or customer data routes without role checks.

# Client-side cart order submission
@app.post('/api/orders/client-cart')
@authenticated
def place_client_cart_order():
    data = require_json()
    address = data.get('ShippingAddress')
    items = data.get('items')
    if not isinstance(address, str) or not address.strip() or len(address.strip()) > 255:
        raise ValueError('ShippingAddress is required (maximum 255 characters)')
    if not isinstance(items, list) or not 1 <= len(items) <= 250:
        raise ValueError('A nonempty cart with at most 250 products is required')

    requested = {}
    for item in items:
        if not isinstance(item, dict):
            raise ValueError('Invalid cart item')
        product_id = item.get('ProductID')
        quantity = item.get('Quantity')
        cents = item.get('PriceCents')
        if type(product_id) is not int or not 1 <= product_id <= 2147483647:
            raise ValueError('Invalid ProductID')
        if type(quantity) is not int or not 1 <= quantity <= 2147483647:
            raise ValueError('Invalid quantity')
        if type(cents) is not int or not 0 <= cents <= 9999999999:
            raise ValueError('Invalid expected price')
        if product_id in requested:
            raise ValueError('Duplicate product in cart')
        requested[product_id] = (quantity, cents)

    conn = db_connect()
    try:
        cur = conn.cursor(dictionary=True)
        verified = []
        total = Decimal('0.00')
        for product_id, (quantity, cents) in sorted(requested.items()):
            cur.execute('''SELECT p.ProductName, p.Price, p.IsActive, i.Quantity
                           FROM products p JOIN inventory i ON i.ProductID = p.ProductID
                           WHERE p.ProductID = %s FOR UPDATE''', (product_id,))
            product = cur.fetchone()
            if not product or not product['IsActive'] or product['Quantity'] < quantity:
                conn.rollback()
                return reply({'error': f'Product {product_id} is unavailable or has insufficient stock.'}, 409)
            price = product['Price']
            if price * 100 != cents:
                conn.rollback()
                return reply({'error': f'Price changed for {product["ProductName"]}.'}, 409)
            subtotal = price * quantity
            total += subtotal
            if total > Decimal('99999999.99'):
                raise ValueError('Order total exceeds the supported limit')
            verified.append((product_id, quantity, price, subtotal))

        cur.execute('''INSERT INTO orders
                       (CustomerID, TotalAmount, Status, OrderType, ShippingAddress)
                       VALUES (%s, %s, %s, %s, %s)''',
                    (g.customer['CustomerID'], total, 'Pending', 'Online', address.strip()))
        order_id = cur.lastrowid
        for product_id, quantity, price, subtotal in verified:
            cur.execute('''INSERT INTO orderdetails
                           (OrderID, ProductID, Quantity, UnitPrice, Subtotal)
                           VALUES (%s, %s, %s, %s, %s)''',
                        (order_id, product_id, quantity, price, subtotal))
            cur.execute('''UPDATE inventory SET Quantity = Quantity - %s
                           WHERE ProductID = %s AND Quantity >= %s''',
                        (quantity, product_id, quantity))
            if cur.rowcount != 1:
                conn.rollback()
                return reply({'error': 'Inventory changed. Review the cart again.'}, 409)
        conn.commit()
        return reply({'OrderID': order_id, 'Status': 'Pending', 'TotalAmount': total,
                      'message': 'Order placed. No payment collected.'}, 201)
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


if __name__ == '__main__':
    print(app.url_map)
    app.run(debug=os.getenv('FLASK_DEBUG') == '1')
