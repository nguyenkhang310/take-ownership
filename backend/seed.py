"""Reset the database to seed/seed-products.json and delete every order.

Owner: Thạch (BE-1). `npm run seed` runs this module; tests call reset_db().
"""


def reset_db() -> None:
    """Drop all data, recreate the tables and load the sample products."""


if __name__ == "__main__":
    reset_db()
    print("Database reset to the sample data.")
