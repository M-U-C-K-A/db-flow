#!/usr/bin/env python3
"""
Script de génération de bases de données SQLite de test pour DB-Flow Studio.
Utilise Faker pour générer des données réalistes.

Usage:
    pip install faker
    python generate_test_db.py
"""

import sqlite3
import os
import random
from datetime import datetime, timedelta

try:
    from faker import Faker
except ImportError:
    print("Faker n'est pas installé. Installation en cours...")
    os.system("pip install faker")
    from faker import Faker

fake = Faker('fr_FR')

def create_database(filename: str):
    """Crée une base de données SQLite avec plusieurs tables et relations."""
    
    if os.path.exists(filename):
        os.remove(filename)
    
    conn = sqlite3.connect(filename)
    cursor = conn.cursor()
    
    # Table: users (clé primaire)
    cursor.execute('''
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            username TEXT NOT NULL,
            first_name TEXT,
            last_name TEXT,
            password_hash TEXT NOT NULL,
            is_active BOOLEAN DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Table: categories (clé primaire)
    cursor.execute('''
        CREATE TABLE categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            description TEXT,
            parent_id INTEGER,
            FOREIGN KEY (parent_id) REFERENCES categories(id)
        )
    ''')
    
    # Table: products (clé primaire + clé étrangère)
    cursor.execute('''
        CREATE TABLE products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sku TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            price DECIMAL(10, 2) NOT NULL,
            stock_quantity INTEGER DEFAULT 0,
            category_id INTEGER,
            created_by INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (category_id) REFERENCES categories(id),
            FOREIGN KEY (created_by) REFERENCES users(id)
        )
    ''')
    
    # Table: orders (clé primaire + clé étrangère)
    cursor.execute('''
        CREATE TABLE orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_number TEXT UNIQUE NOT NULL,
            user_id INTEGER NOT NULL,
            status TEXT DEFAULT 'pending',
            total_amount DECIMAL(10, 2) NOT NULL,
            shipping_address TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    ''')
    
    # Table: order_items (table de jonction avec clés étrangères composites)
    cursor.execute('''
        CREATE TABLE order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price DECIMAL(10, 2) NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        )
    ''')
    
    # Table: reviews (clé étrangère vers users et products)
    cursor.execute('''
        CREATE TABLE reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            rating INTEGER CHECK(rating >= 1 AND rating <= 5),
            comment TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
        )
    ''')
    
    # Créer des index
    cursor.execute('CREATE INDEX idx_products_category ON products(category_id)')
    cursor.execute('CREATE INDEX idx_orders_user ON orders(user_id)')
    cursor.execute('CREATE INDEX idx_order_items_order ON order_items(order_id)')
    
    conn.commit()
    
    # Générer des données
    print(f"Génération des données pour {filename}...")
    
    # Users (50)
    users = []
    for _ in range(50):
        users.append((
            fake.unique.email(),
            fake.user_name(),
            fake.first_name(),
            fake.last_name(),
            fake.sha256(),
            random.choice([True, True, True, False]),
            fake.date_time_between(start_date='-2y', end_date='now'),
            datetime.now()
        ))
    cursor.executemany('''
        INSERT INTO users (email, username, first_name, last_name, password_hash, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', users)
    
    # Categories (10 + sous-catégories)
    categories = [
        ('Électronique', 'electronique', 'Appareils électroniques et gadgets', None),
        ('Vêtements', 'vetements', 'Mode et habillement', None),
        ('Maison', 'maison', 'Articles pour la maison', None),
        ('Sports', 'sports', 'Équipements sportifs', None),
        ('Livres', 'livres', 'Livres et médias', None),
    ]
    cursor.executemany('''
        INSERT INTO categories (name, slug, description, parent_id)
        VALUES (?, ?, ?, ?)
    ''', categories)
    
    # Sous-catégories
    sub_categories = [
        ('Smartphones', 'smartphones', 'Téléphones mobiles', 1),
        ('Ordinateurs', 'ordinateurs', 'PC et laptops', 1),
        ('T-shirts', 't-shirts', 'Hauts décontractés', 2),
        ('Pantalons', 'pantalons', 'Bas et jeans', 2),
        ('Cuisine', 'cuisine', 'Ustensiles de cuisine', 3),
        ('Football', 'football', 'Équipement de foot', 4),
        ('Romans', 'romans', 'Fiction et romans', 5),
    ]
    cursor.executemany('''
        INSERT INTO categories (name, slug, description, parent_id)
        VALUES (?, ?, ?, ?)
    ''', sub_categories)
    
    # Products (100)
    products = []
    for i in range(100):
        products.append((
            f'SKU-{fake.unique.random_number(digits=6)}',
            fake.catch_phrase(),
            fake.text(max_nb_chars=200),
            round(random.uniform(9.99, 999.99), 2),
            random.randint(0, 500),
            random.randint(1, 12),
            random.randint(1, 50),
            fake.date_time_between(start_date='-1y', end_date='now')
        ))
    cursor.executemany('''
        INSERT INTO products (sku, name, description, price, stock_quantity, category_id, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', products)
    
    # Orders (200)
    orders = []
    statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
    for i in range(200):
        orders.append((
            f'ORD-{fake.unique.random_number(digits=8)}',
            random.randint(1, 50),
            random.choice(statuses),
            round(random.uniform(29.99, 1999.99), 2),
            fake.address(),
            fake.date_time_between(start_date='-6m', end_date='now')
        ))
    cursor.executemany('''
        INSERT INTO orders (order_number, user_id, status, total_amount, shipping_address, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', orders)
    
    # Order items (500)
    order_items = []
    for _ in range(500):
        quantity = random.randint(1, 5)
        unit_price = round(random.uniform(9.99, 299.99), 2)
        order_items.append((
            random.randint(1, 200),
            random.randint(1, 100),
            quantity,
            unit_price
        ))
    cursor.executemany('''
        INSERT INTO order_items (order_id, product_id, quantity, unit_price)
        VALUES (?, ?, ?, ?)
    ''', order_items)
    
    # Reviews (150)
    reviews = []
    for _ in range(150):
        reviews.append((
            random.randint(1, 50),
            random.randint(1, 100),
            random.randint(1, 5),
            fake.paragraph() if random.random() > 0.3 else None,
            fake.date_time_between(start_date='-1y', end_date='now')
        ))
    cursor.executemany('''
        INSERT INTO reviews (user_id, product_id, rating, comment, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', reviews)
    
    conn.commit()
    conn.close()
    
    print(f"✅ Base de données créée: {filename}")
    print(f"   - 50 utilisateurs")
    print(f"   - 12 catégories")
    print(f"   - 100 produits")
    print(f"   - 200 commandes")
    print(f"   - 500 articles de commande")
    print(f"   - 150 avis")


def main():
    """Point d'entrée principal."""
    output_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Créer plusieurs bases de données pour les tests
    databases = [
        "ecommerce_test.db",
        "ecommerce_sample.sqlite",
        "test_data.sqlite3",
    ]
    
    for db_name in databases:
        db_path = os.path.join(output_dir, db_name)
        create_database(db_path)
    
    print("\n🎉 Toutes les bases de données de test ont été créées!")
    print(f"📁 Emplacement: {output_dir}")


if __name__ == "__main__":
    main()
