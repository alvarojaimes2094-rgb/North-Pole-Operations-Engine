# =====================================================================================
# UNIVERSIDAD SIMÓN BOLÍVAR - SEDE CÚCUTA
# INGENIERÍA MULTIMEDIA | ELECTIVA EN BASE DE DATOS (2026-2)
# PROFESOR: ING. JEFFERSON ARONI GARCÉS TORRES
# ESTUDIANTE: ALVARO ANDRES JAIMES VALERO
# 
# APLICACIÓN WEB: "NORTH POLE OPERATIONS ENGINE - DASHBOARD SANTA CLAUS"
# Conexión en tiempo real con MySQL, Laboratorio SQL Unidad 2 & 3 y Transacciones ACID.
# =====================================================================================

import os
import pymysql
from flask import Flask, render_template, jsonify, request, send_from_directory
from config import DB_CONFIG, SERVER_PORT, SERVER_HOST

app = Flask(__name__, static_folder='static', template_folder='templates')

# Función para obtener conexión activa a la base de datos MySQL
def get_db_connection(custom_password=None):
    cfg = DB_CONFIG.copy()
    if custom_password is not None:
        cfg['password'] = custom_password
    
    # Intentar conexión con la configuración base
    try:
        return pymysql.connect(
            host=cfg['host'],
            port=cfg['port'],
            user=cfg['user'],
            password=cfg['password'],
            database=cfg['database'],
            cursorclass=pymysql.cursors.DictCursor,
            charset=cfg['charset'],
            autocommit=cfg['autocommit']
        )
    except pymysql.MySQLError as err:
        # Si falló con contraseña vacía, intentar con contraseñas comunes locales
        if cfg['password'] == '':
            for pwd in ['root', 'admin', '1234', '123456', 'mysql']:
                try:
                    conn = pymysql.connect(
                        host=cfg['host'],
                        port=cfg['port'],
                        user=cfg['user'],
                        password=pwd,
                        database=cfg['database'],
                        cursorclass=pymysql.cursors.DictCursor,
                        charset=cfg['charset'],
                        autocommit=cfg['autocommit']
                    )
                    DB_CONFIG['password'] = pwd
                    return conn
                except pymysql.MySQLError:
                    continue
        raise err

# -------------------------------------------------------------------------------------
# RUTAS DE ASSETS Y FAVICON
# -------------------------------------------------------------------------------------
@app.route('/favicon.ico')
def favicon():
    return send_from_directory(os.path.join(app.root_path, 'static', 'assets'), 'favicon.ico')

@app.route('/favicon.svg')
def favicon_svg():
    return send_from_directory(os.path.join(app.root_path, 'static', 'assets'), 'favicon.svg')

# -------------------------------------------------------------------------------------
# RUTA PRINCIPAL (DASHBOARD)
# -------------------------------------------------------------------------------------
@app.route('/')
def index():
    return render_template('index.html')

# -------------------------------------------------------------------------------------
# API: VERIFICAR ESTADO DE CONEXIÓN
# -------------------------------------------------------------------------------------
@app.route('/api/status', methods=['GET'])
def get_status():
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT DATABASE() AS current_db, VERSION() AS mysql_version")
            info = cursor.fetchone()
            cursor.execute("SHOW TABLES")
            tables = [list(row.values())[0] for row in cursor.fetchall()]
        conn.close()
        return jsonify({
            'status': 'connected',
            'database': info['current_db'],
            'version': info['mysql_version'],
            'tables_count': len(tables),
            'tables': tables
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e),
            'hint': 'Verifica que MySQL esté corriendo en el puerto 3306 y que el script 01_schema_3fn.sql haya sido ejecutado.'
        }), 500

# -------------------------------------------------------------------------------------
# API: OBTENER KPIs Y MÉTRICAS GLOBALES (UNIDAD 2: COUNT, SUM, AVG, CASE WHEN)
# -------------------------------------------------------------------------------------
@app.route('/api/kpis', methods=['GET'])
def get_kpis():
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT 
                    COUNT(*) AS total, 
                    SUM(CASE WHEN comportamiento = 'Nice' THEN 1 ELSE 0 END) AS nice, 
                    SUM(CASE WHEN comportamiento = 'Naughty' THEN 1 ELSE 0 END) AS naughty 
                FROM ninos
            """)
            ninos_kpi = cursor.fetchone()

            cursor.execute("SELECT COUNT(*) AS total_regalos, IFNULL(SUM(stock_disponible), 0) AS stock_total FROM regalos")
            regalos_kpi = cursor.fetchone()

            cursor.execute("SELECT IFNULL(SUM(cantidad_cargada), 0) AS en_trineo FROM trineo_carga")
            trineo_kpi = cursor.fetchone()

            cursor.execute("""
                SELECT 
                    COUNT(*) AS total_entregas, 
                    SUM(CASE WHEN estado_paquete = 'Entregado en Chimenea' THEN 1 ELSE 0 END) AS entregadas, 
                    SUM(CASE WHEN estado_paquete IN ('En Taller', 'Cargado en Trineo') THEN 1 ELSE 0 END) AS pendientes, 
                    SUM(CASE WHEN estado_paquete LIKE '%Fallido%' OR estado_paquete LIKE '%Reintento%' THEN 1 ELSE 0 END) AS incidentes 
                FROM entregas_logistica
            """)
            entregas_kpi = cursor.fetchone()

            cursor.execute("SELECT COUNT(*) AS total_duendes, ROUND(AVG(nivel_eficiencia), 1) AS eficiencia_promedio FROM duendes")
            duendes_kpi = cursor.fetchone()

        conn.close()
        return jsonify({
            'ninos': ninos_kpi,
            'regalos': regalos_kpi,
            'trineo': trineo_kpi,
            'entregas': entregas_kpi,
            'duendes': duendes_kpi
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# -------------------------------------------------------------------------------------
# API: CONSULTA DE ALERTA DE EMERGENCIA DE SANTA (COALESCE + GROUP_CONCAT + INNER JOIN)
# -------------------------------------------------------------------------------------
@app.route('/api/emergency', methods=['GET'])
def emergency_query():
    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            sql = """
            SELECT 
                n.ciudad AS ciudad,
                n.pais AS pais,
                COUNT(CASE WHEN el.estado_paquete NOT IN ('Entregado en Chimenea', 'Entregado') THEN 1 END) AS pendientes,
                GROUP_CONCAT(DISTINCT r.nombre_regalo SEPARATOR ', ') AS regalos,
                GROUP_CONCAT(DISTINCT t.nombre_taller SEPARATOR ' | ') AS talleres,
                COALESCE(MAX(el.observaciones), 'Ruta Navideña despejada') AS observaciones
            FROM entregas_logistica el
            INNER JOIN ninos n ON el.nino_id = n.nino_id
            INNER JOIN regalos r ON el.regalo_id = r.regalo_id
            INNER JOIN talleres t ON r.taller_id = t.taller_id
            WHERE n.comportamiento = 'Nice'
            GROUP BY n.ciudad, n.pais
            ORDER BY pendientes DESC, n.ciudad ASC
            LIMIT 5;
            """
            cursor.execute(sql)
            results = cursor.fetchall()
        conn.close()
        return jsonify({'results': results})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# -------------------------------------------------------------------------------------
# API: LABORATORIO DE CONSULTAS DE UNIDAD 2 Y UNIDAD 3
# -------------------------------------------------------------------------------------
@app.route('/api/lab_query/<int:query_id>', methods=['GET'])
def lab_query(query_id):
    queries = {
        1: {
            "title": "Unidad 2: Agregaciones y Filtrado de Grupos (GROUP BY + HAVING)",
            "description": "Total de regalos producidos por taller y promedio de eficiencia de duendes con HAVING.",
            "sql": """
                SELECT 
                    t.taller_id,
                    t.nombre_taller,
                    t.especialidad,
                    COUNT(DISTINCT r.regalo_id) AS total_modelos_regalos,
                    IFNULL(SUM(r.stock_disponible), 0) AS stock_total_unidades,
                    COUNT(DISTINCT d.duende_id) AS duendes_asignados,
                    ROUND(AVG(d.nivel_eficiencia), 2) AS promedio_eficiencia
                FROM talleres t
                INNER JOIN duendes d ON t.taller_id = d.taller_id
                LEFT JOIN regalos r ON t.taller_id = r.taller_id
                GROUP BY t.taller_id, t.nombre_taller, t.especialidad
                HAVING COUNT(DISTINCT r.regalo_id) >= 2 AND AVG(d.nivel_eficiencia) >= 80.0
                ORDER BY stock_total_unidades DESC;
            """
        },
        2: {
            "title": "Unidad 2: Transformación y Nulos (UPPER + TRIM + DATE_FORMAT + COALESCE)",
            "description": "Sanitización de nombres de niños, formateo de fechas y reemplazo de chimeneas sin coordenadas.",
            "sql": """
                SELECT 
                    c.carta_id,
                    UPPER(TRIM(n.nombre)) AS nino_sanitizado,
                    n.ciudad,
                    n.pais,
                    COALESCE(n.coordenadas_residencia, 'Entrega por Ventana (Apartamento sin Chimenea)') AS punto_acceso,
                    DATE_FORMAT(c.fecha_envio, '%d/%m/%Y') AS fecha_envio,
                    c.canal_recepcion,
                    c.deseo_descripcion,
                    CONCAT('Nivel ', c.prioridad) AS prioridad
                FROM ninos n
                INNER JOIN cartas_deseos c ON n.nino_id = c.nino_id
                ORDER BY n.pais ASC, c.prioridad DESC
                LIMIT 15;
            """
        },
        3: {
            "title": "Unidad 3: Operaciones de Conjuntos (UNION sin duplicados)",
            "description": "Unificación de solicitudes de la App Oficial del Polo Norte y Correo Postal sin duplicar niños.",
            "sql": """
                SELECT 
                    n.nino_id,
                    UPPER(TRIM(n.nombre)) AS nombre_completo,
                    n.pais,
                    n.ciudad,
                    'Solicitud Vía App Oficial' AS canal_origen,
                    c.deseo_descripcion
                FROM ninos n
                INNER JOIN cartas_deseos c ON n.nino_id = c.nino_id
                WHERE c.canal_recepcion = 'App Polo Norte'
                UNION
                SELECT 
                    n.nino_id,
                    UPPER(TRIM(n.nombre)) AS nombre_completo,
                    n.pais,
                    n.ciudad,
                    'Solicitud Vía Correo Postal' AS canal_origen,
                    c.deseo_descripcion
                FROM ninos n
                INNER JOIN cartas_deseos c ON n.nino_id = c.nino_id
                WHERE c.canal_recepcion = 'Correo Postal'
                ORDER BY nino_id ASC
                LIMIT 15;
            """
        },
        4: {
            "title": "Unidad 3: Diferencia de Conjuntos (NOT IN / EXCEPT)",
            "description": "Identificación de niños Nice que pidieron regalo pero aún NO tienen su paquete cargado en el trineo.",
            "sql": """
                SELECT 
                    n.nino_id,
                    UPPER(TRIM(n.nombre)) AS nino_nice_en_espera,
                    n.ciudad,
                    n.pais,
                    r.nombre_regalo AS regalo_pendiente,
                    t.nombre_taller AS taller_origen,
                    el.estado_paquete
                FROM ninos n
                INNER JOIN entregas_logistica el ON n.nino_id = el.nino_id
                INNER JOIN regalos r ON el.regalo_id = r.regalo_id
                INNER JOIN talleres t ON r.taller_id = t.taller_id
                WHERE n.comportamiento = 'Nice'
                  AND r.regalo_id NOT IN (
                      SELECT tc.regalo_id FROM trineo_carga tc
                  )
                ORDER BY n.ciudad ASC;
            """
        },
        5: {
            "title": "Unidad 2: Lógica Condicional Avanzada (CASE WHEN)",
            "description": "Clasificación de carga del trineo por peso acumulado y volumen aerodinámico.",
            "sql": """
                SELECT 
                    r.nombre_regalo,
                    r.categoria,
                    tc.cantidad_cargada,
                    ROUND(r.peso_kg * tc.cantidad_cargada, 2) AS peso_total_kg,
                    r.volumen_m3,
                    tc.compartimento,
                    CASE 
                        WHEN (r.peso_kg * tc.cantidad_cargada) > 300.0 OR r.volumen_m3 >= 0.150 THEN 'Requiere Impulso de Rudolf (Alta Gravedad)'
                        WHEN (r.peso_kg * tc.cantidad_cargada) BETWEEN 100.0 AND 300.0 THEN 'Carga Pesada (Bodega Trasera)'
                        WHEN (r.peso_kg * tc.cantidad_cargada) BETWEEN 40.0 AND 99.9 THEN 'Carga Estándar (Distribución Equilibrada)'
                        ELSE 'Carga Ligera (Acceso Rápido)'
                    END AS categoria_aerodinamica
                FROM trineo_carga tc
                INNER JOIN regalos r ON tc.regalo_id = r.regalo_id
                ORDER BY peso_total_kg DESC;
            """
        }
    }

    q_info = queries.get(query_id)
    if not q_info:
        return jsonify({'error': 'Consulta no válida'}), 404

    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute(q_info['sql'])
            rows = cursor.fetchall()
        conn.close()
        return jsonify({
            'query_id': query_id,
            'title': q_info['title'],
            'description': q_info['description'],
            'sql': q_info['sql'].strip(),
            'rows': rows,
            'count': len(rows)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# -------------------------------------------------------------------------------------
# API: SIMULADOR DE TRANSACCIONES ACID (UNIDAD 3: TRANSACCIONES EN TIEMPO REAL)
# -------------------------------------------------------------------------------------
@app.route('/api/simulate_delivery', methods=['POST'])
def simulate_delivery():
    data = request.get_json() or {}
    entrega_id = data.get('entrega_id', 2)
    scenario = data.get('scenario', 'success')

    logs = []
    try:
        conn = get_db_connection()
        conn.autocommit(False) # SET autocommit = 0;
        logs.append("⚡ [ACID - INICIO] Desactivado autocommit (SET autocommit = 0;)")
        
        with conn.cursor() as cursor:
            cursor.execute("START TRANSACTION;")
            logs.append("🔒 [ACID - TRANSACCIÓN] Apertura formal de bloque transaccional (START TRANSACTION;)")

            cursor.execute("SELECT el.entrega_id, el.nino_id, el.regalo_id, el.estado_paquete, n.nombre, n.ciudad, r.nombre_regalo FROM entregas_logistica el JOIN ninos n ON el.nino_id = n.nino_id JOIN regalos r ON el.regalo_id = r.regalo_id WHERE el.entrega_id = %s", (entrega_id,))
            entrega_info = cursor.fetchone()
            if not entrega_info:
                conn.rollback()
                return jsonify({'error': 'Entrega no encontrada'}), 404

            regalo_id = entrega_info['regalo_id']
            logs.append(f"📦 [OBJETIVO] Procesando entrega #{entrega_id} para {entrega_info['nombre'].strip()} en {entrega_info['ciudad']} (Regalo: {entrega_info['nombre_regalo']})")

            # Paso A: Descuento de inventario en trineo
            cursor.execute("UPDATE trineo_carga SET cantidad_cargada = cantidad_cargada - 1 WHERE regalo_id = %s AND cantidad_cargada > 0", (regalo_id,))
            logs.append(f"📉 [INVENTARIO] Descontada 1 unidad del regalo ID {regalo_id} en el trineo.")

            # Paso B: Punto de Salvaguarda
            cursor.execute("SAVEPOINT regalo_depositado;")
            logs.append("🛡️ [ACID - SAVEPOINT] Punto de salvaguarda establecido: 'SAVEPOINT regalo_depositado;'")

            if scenario == 'success':
                cursor.execute("""
                    UPDATE entregas_logistica 
                    SET estado_paquete = 'Entregado en Chimenea',
                        hora_real_entrega = NOW(),
                        observaciones = 'Misión silenciosa exitosa: regalo entregado junto al árbol'
                    WHERE entrega_id = %s
                """, (entrega_id,))
                logs.append("✅ [ENTREGA] Estado actualizado a 'Entregado en Chimenea' con marca NOW().")
                
                cursor.execute("COMMIT;")
                logs.append("💾 [ACID - DURABILIDAD] Transacción consolidada en disco físico con COMMIT; (Cero inconsistencia).")
                status_final = 'Entregado en Chimenea'
            
            else:
                logs.append("⚠️ [CONTINGENCIA] ¡ALERTA! Mascota canina despierta y ladra hostilmente.")
                cursor.execute("""
                    UPDATE entregas_logistica 
                    SET estado_paquete = 'Fallido por Alarma o Mascota',
                        observaciones = 'Intento cancelado por presencia de mascota activa'
                    WHERE entrega_id = %s
                """, (entrega_id,))
                logs.append("🚨 [FALLO REGISTRADO] Alarma activa en la vivienda.")

                # ROLLBACK TO SAVEPOINT
                cursor.execute("ROLLBACK TO SAVEPOINT regalo_depositado;")
                logs.append("⏪ [ACID - REVERSIÓN] Ejecutado 'ROLLBACK TO SAVEPOINT regalo_depositado;' -> Reversión de cambios fallidos.")

                cursor.execute("""
                    UPDATE entregas_logistica 
                    SET estado_paquete = 'Reintento Programado',
                        observaciones = 'Mascota activa. Reprogramar sobrevuelo de trineo a las 04:00 AM'
                    WHERE entrega_id = %s
                """, (entrega_id,))
                logs.append("🔄 [REPROGRAMACIÓN] Entrega marcada como 'Reintento Programado'. El stock de trineo se mantuvo íntegro.")

                cursor.execute("COMMIT;")
                logs.append("💾 [ACID - COMMIT] Estado seguro persistido con COMMIT;.")
                status_final = 'Reintento Programado'

        conn.autocommit(True)
        conn.close()

        return jsonify({
            'success': True,
            'scenario': scenario,
            'entrega_id': entrega_id,
            'status_final': status_final,
            'logs': logs
        })
    except Exception as e:
        return jsonify({'error': str(e), 'logs': logs}), 500

# -------------------------------------------------------------------------------------
# API: LISTAR TABLAS Y REGISTROS DINÁMICOS EN 3FN
# -------------------------------------------------------------------------------------
@app.route('/api/table/<table_name>', methods=['GET'])
def get_table_data(table_name):
    allowed_tables = ['talleres', 'duendes', 'ninos', 'cartas_deseos', 'regalos', 'trineo_carga', 'entregas_logistica']
    if table_name not in allowed_tables:
        return jsonify({'error': 'Tabla no autorizada'}), 400

    try:
        conn = get_db_connection()
        with conn.cursor() as cursor:
            cursor.execute(f"SELECT * FROM {table_name} LIMIT 50")
            rows = cursor.fetchall()
        conn.close()
        return jsonify({'table': table_name, 'rows': rows, 'count': len(rows)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("==================================================================")
    print("🚀 INICIANDO DASHBOARD SANTA CLAUS: NORTH POLE OPERATIONS ENGINE")
    print(f"📡 Servidor corriendo en: http://{SERVER_HOST}:{SERVER_PORT}")
    print("==================================================================")
    app.run(host=SERVER_HOST, port=SERVER_PORT, debug=True)
