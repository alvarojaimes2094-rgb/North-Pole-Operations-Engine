# =====================================================================================
# CONFIGURACIÓN DE CONEXIÓN A LA BASE DE DATOS
# North Pole Operations Engine - Universidad Simón Bolívar
# =====================================================================================

DB_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'root',
    'password': '',          # Modifica aquí tu contraseña de MySQL si tienes una asignada (ej: 'root', 'admin')
    'database': 'north_pole_ops',
    'charset': 'utf8mb4',
    'autocommit': True
}

# Puerto donde correrá la aplicación web
SERVER_PORT = 5000
SERVER_HOST = '127.0.0.1'
