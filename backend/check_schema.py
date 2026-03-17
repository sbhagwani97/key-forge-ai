import sqlite3
conn = sqlite3.connect('keyforge.db')
cursor = conn.cursor()

def check_table(table_name):
    cursor.execute(f"PRAGMA table_info({table_name})")
    cols = [c[1] for c in cursor.fetchall()]
    print(f"{table_name} columns: {cols}")

check_table('users')
check_table('teams')
check_table('virtual_keys')
check_table('request_logs')
conn.close()
