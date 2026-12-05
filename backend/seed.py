"""Reset the shop to its original sample data and remove all orders."""

from backend.app.db import engine, metadata, products, seed_products


def reset_db() -> None:
    rows = seed_products()
    with engine.begin() as conn:
        metadata.drop_all(conn)
        metadata.create_all(conn)
        conn.execute(products.insert(), rows)


if __name__ == "__main__":
    reset_db()
    print("Database reset to the sample data.")
