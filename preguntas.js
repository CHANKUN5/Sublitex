window.SUBLITEX_DEFAULT_QUESTIONS = [
    {
        "id":  "1",
        "categoria":  "Diagnóstico",
        "pregunta":  "¿Qué técnica usaron para identificar el problema y cómo lo priorizaron?",
        "respuesta":  "Identificamos el problema mediante la técnica de observación del proceso. Luego aplicamos una primera encuesta a cuatro integrantes del equipo de desarrollo: evaluaron cinco problemas por frecuencia, importancia y factibilidad, con puntajes de 1, 3 y 5. La alta dependencia técnica obtuvo 56 de 60 puntos. En una segunda encuesta, el equipo calificó ocho causas del 1 al 10; ordenamos los resultados y elaboramos el diagrama de Pareto para identificar las causas principales."
    },
    {
        "id":  "2",
        "categoria":  "Evaluación económica",
        "pregunta":  "¿Cuál es el beneficio/costo y cuándo se recupera la inversión?",
        "respuesta":  "La tesina proyecta S/ 27,600 de beneficio anual frente a S/ 4,082.04 de costo. La relación beneficio/costo estimada es 6.76 y el retorno proyectado es de 1 mes y 23 días. Son proyecciones que deben verificarse con resultados de operación."
    },
    {
        "id":  "3",
        "categoria":  "Diagnóstico",
        "pregunta":  "¿Qué técnica usaron para analizar las causas y cuántas categorías tiene su Ishikawa?",
        "respuesta":  "Usamos el diagrama de causa y efecto o Ishikawa con tres ramas adaptadas al diagnóstico: mano de obra, método y material. Allí agrupamos las ocho causas identificadas."
    },
    {
        "id":  "4",
        "categoria":  "Resultados",
        "pregunta":  "¿Cómo saben que la propuesta solucionó el problema?",
        "respuesta":  "Implementamos funciones dirigidas a las causas priorizadas. El proceso mejorado estima reducir la atención de un ajuste de 120 a 30 minutos; el impacto real debe medirse durante un periodo de operación."
    },
    {
        "id":  "5",
        "categoria":  "Requisitos",
        "pregunta":  "¿Qué requisitos funcionales y no funcionales definieron?",
        "respuesta":  "Los funcionales son operaciones que la plataforma debe ejecutar: registrar practicantes, gestionar asistencia, asignar cursos, guardar evaluaciones y administrar proyectos. Los no funcionales establecen condiciones de funcionamiento, como acceso según permisos, facilidad de uso y mantenimiento. Los obtuvimos de la observación del proceso y las encuestas."
    },
    {
        "id":  "6",
        "categoria":  "Arquitectura",
        "pregunta":  "¿Qué arquitectura tiene SOFI Web?",
        "respuesta":  "Usa tres capas: Next.js para la interfaz, NestJS para las reglas de negocio y PostgreSQL como base relacional. NestJS es un monolito modular: asistencia, capacitación y proyectos están separados en módulos de código, pero funcionan dentro de una sola API. Prisma vincula los datos mediante relaciones, por ejemplo, cada asistencia pertenece a un practicante."
    },
    {
        "id":  "7",
        "categoria":  "Arquitectura",
        "pregunta":  "¿Por qué eligieron esa arquitectura y esas tecnologías?",
        "respuesta":  "Una API modular permite organizar las funciones sin operar varios servicios de negocio. Next.js y NestJS coinciden con las tecnologías usadas en la capacitación de APM y facilitan el mantenimiento por el equipo."
    },
    {
        "id":  "8",
        "categoria":  "Base de datos",
        "pregunta":  "¿Qué tipo de base de datos eligieron y por qué?",
        "respuesta":  "Elegimos PostgreSQL, una base de datos relacional, porque practicantes, asistencias, cursos y proyectos están vinculados. Las claves foráneas mantienen esas relaciones y las transacciones ayudan a conservar la consistencia de los registros."
    },
    {
        "id":  "9",
        "categoria":  "Plataforma",
        "pregunta":  "¿Por qué lo llaman plataforma interna?",
        "respuesta":  "Varias funciones administrativas utilizan una base común de datos y servicios. Esa reutilización permite sustentar la denominación de plataforma interna según Gawer y Cusumano; SOFI también es un sistema web."
    },
    {
        "id":  "10",
        "categoria":  "Seguridad",
        "pregunta":  "¿Qué medidas de seguridad aplicaron?",
        "respuesta":  "El acceso comprueba correo y cuenta activa, código temporal, JWT y permisos por función. La API limita peticiones y el despliegue usa HTTPS. Las condiciones de seguridad del servidor se describen según su configuración verificada."
    },
    {
        "id":  "11",
        "categoria":  "Proceso anterior",
        "pregunta":  "En el proceso anterior, ¿cómo pasaban los datos de Excel a la base?",
        "respuesta":  "Primero se clasificaban los registros en Excel. Luego se mapeaban sus columnas con Visual Studio 2022 a los campos correspondientes de la base de datos, se ejecutaba la carga y se comprobaba el cambio. Es el paso de migración del DOP anterior."
    },
    {
        "id":  "12",
        "categoria":  "Frontend",
        "pregunta":  "¿Qué criterios siguieron para el frontend?",
        "respuesta":  "Organizamos las pantallas por funciones y permisos. Priorizamos filtros para localizar registros, formularios claros y confirmación de los cambios. La interfaz se implementó en Next.js."
    },
    {
        "id":  "13",
        "categoria":  "Metodología",
        "pregunta":  "¿Qué metodología usaron y por qué?",
        "respuesta":  "Usamos Scrum, una metodología ágil. Cada sprint tenía un objetivo y duraba aproximadamente una semana y media o dos semanas. Nos permitió entregar y revisar funciones por partes y ajustar las tareas pendientes."
    },
    {
        "id":  "14",
        "categoria":  "Metodología",
        "pregunta":  "¿Cómo se relacionan los sprints con el cronograma?",
        "respuesta":  "El cronograma fijó actividades, responsables y 40 días hábiles. Dentro de ese plazo organizamos el trabajo en sprints de alrededor de una semana y media a dos semanas, cada uno con un objetivo y una entrega revisable."
    },
    {
        "id":  "15",
        "categoria":  "Desarrollo",
        "pregunta":  "¿Cuál fue la mayor dificultad técnica?",
        "respuesta":  "Migrar las reglas del backend de Spring Boot a NestJS conservando el comportamiento de los datos y evitando escrituras duplicadas. También integramos autenticación con JWT y notificaciones en tiempo real mediante WebSocket, que verifica el token al conectar."
    },
    {
        "id":  "16",
        "categoria":  "Pruebas",
        "pregunta":  "¿Qué pruebas realizaron?",
        "respuesta":  "Revisamos los flujos funcionales principales y el backend contiene pruebas automatizadas. La observación de cerca de 50 personas usando SOFI simultáneamente es experiencia de operación, no una prueba de carga controlada."
    },
    {
        "id":  "17",
        "categoria":  "Despliegue",
        "pregunta":  "¿Cómo se despliega el sistema?",
        "respuesta":  "El diagrama muestra un VPS de Hetzner donde ejecutamos, mediante Docker Compose, SOFI-WEB, la API NestJS y PostgreSQL 16. Traefik recibe las peticiones HTTPS: dirige botfn.sublitex.pe a la web y botbk.sublitex.pe a la API. La web consume la API con JWT; el backend aplica la lógica y consulta PostgreSQL por la red interna. Así se distinguen presentación, lógica y datos dentro de un único servidor."
    },
    {
        "id":  "18",
        "categoria":  "Continuidad",
        "pregunta":  "¿Qué hacen si se cae el sistema y cuál es el plan para recuperarlo?",
        "respuesta":  "Primero identificamos el servicio afectado con docker ps, revisamos sus registros con docker logs y comprobamos disco y memoria. Docker reinicia los contenedores según su política de reinicio; si no vuelven a funcionar, los levantamos con Docker Compose y verificamos la web, la API y PostgreSQL. Si falla el VPS, restauramos uno de los siete backups automáticos y validamos los datos y el acceso. El despliegue usa un solo VPS, por lo que no hay conmutación automática."
    },
    {
        "id":  "19",
        "categoria":  "Migración técnica",
        "pregunta":  "¿Qué pasos siguieron para migrar de Spring Boot a NestJS?",
        "respuesta":  "Primero hicimos un respaldo SQL de PostgreSQL y probamos su restauración en desarrollo. Después verificamos rutas y reglas, detuvimos las escrituras del servicio anterior, aplicamos el cambio de esquema, desplegamos NestJS y probamos lecturas y escrituras. El registro técnico indica que Spring Boot fue retirado."
    },
    {
        "id":  "20",
        "categoria":  "Limitaciones",
        "pregunta":  "¿Qué limitaciones tiene hoy el sistema?",
        "respuesta":  "Comparte un VPS con otros servicios; falta medir formalmente la capacidad para más usuarios y verificar los beneficios proyectados con datos de operación. También conviene documentar tiempos de recuperación ante fallos."
    },
    {
        "id":  "21",
        "categoria":  "Impacto ambiental",
        "pregunta":  "¿Qué consideraciones ambientales tuvieron?",
        "respuesta":  "Reutilizamos PostgreSQL y el hosting existente, sin adquirir hardware nuevo. Optimizamos las consultas y el uso de recursos del servidor para reducir consumo y evitar caídas de contenedores; Docker permite organizar los servicios y sus recursos. Además, el trabajo 100 % remoto evita traslados del equipo y reduce su huella de carbono. No cuantificamos el ahorro de energía ni las emisiones evitadas."
    },
    {
        "id":  "22",
        "categoria":  "Antecedentes",
        "pregunta":  "¿Qué antecedentes sustentan la propuesta?",
        "respuesta":  "En los antecedentes nacionales, Zarayasi Celestino (2024) aborda la digitalización del control de asistencia que antes se llevaba en cuadernos y hojas de cálculo; Gervacio Ávila (2025) reúne en una web el registro, la supervisión y la consulta de prácticas. En los internacionales, Chiluiza Piedra y Tipantasig Saquinga (2024) dan seguimiento al proceso de prácticas con un sistema desarrollado con Scrum, y Hernández Pérez (2023) muestra la administración de un bot de Discord desde una aplicación web. Esos trabajos respaldan la centralización de asistencia, seguimiento de practicantes y administración web propuesta para APM."
    },
    {
        "id":  "23",
        "categoria":  "Calidad",
        "pregunta":  "¿Qué consideraciones de calidad aplicaron y tienen certificación ISO?",
        "respuesta":  "Usamos seguridad, facilidad de uso y mantenimiento como criterios de calidad, tomando ISO/IEC 25010 como referencia. No afirmamos una certificación ni presentamos la estimación de 120 a 30 minutos como prueba formal de usabilidad."
    },
    {
        "id":  "24",
        "categoria":  "Escalabilidad",
        "pregunta":  "¿El sistema es escalable?",
        "respuesta":  "Su organización modular permite ampliar funciones y el equipo ha observado cerca de 50 usuarios simultáneos sin problemas reportados. Cien usuarios es una proyección pendiente de validar con pruebas de carga; hoy existe un solo VPS."
    },
    {
        "id":  "25",
        "categoria":  "Integración de datos",
        "pregunta":  "¿Cómo pasan los datos de la hoja de cálculo a la base?",
        "respuesta":  "Una sincronización periódica consulta identificador, nombre, apellido y horas base, y actualiza los datos correspondientes del practicante. Los registros de asistencia tienen su propio flujo; no son una copia de esa hoja."
    },
    {
        "id":  "26",
        "categoria":  "Backups",
        "pregunta":  "¿Qué backups tiene SOFI?",
        "respuesta":  "Hay siete backups automáticos rotativos del VPS, almacenados fuera del disco del servidor. También se realizan backups SQL manuales de PostgreSQL y se probó su restauración en desarrollo. La automatización diaria del backup SQL es una mejora pendiente."
    },
    {
        "id":  "27",
        "categoria":  "Factibilidad",
        "pregunta":  "¿Es factible el proyecto?",
        "respuesta":  "Técnicamente usa herramientas que APM conoce y una infraestructura disponible. Económicamente, la tesina proyecta un beneficio/costo de 6.76. La capacidad futura y los beneficios económicos aún requieren medición."
    },
    {
        "id":  "28",
        "categoria":  "Evaluación económica",
        "pregunta":  "¿De dónde sale el valor de S/ 1,150?",
        "respuesta":  "Los dos proyectos detenidos se valoraron juntos en S/ 2,300. Al dividir ese monto entre dos, se tomó S/ 1,150 por proyecto para el escenario económico. Es un valor usado en la proyección, no una ganancia ya obtenida."
    },
    {
        "id":  "29",
        "categoria":  "Normalización",
        "pregunta":  "De las cinco formas normales conocidas, ¿cuántas aplicaron en el sistema?",
        "respuesta":  "En el núcleo del modelo de datos aplicamos las tres primeras formas normales. En 1FN los campos tienen valores atómicos; en 2FN los atributos dependen de la clave completa de su tabla; y en 3FN evitamos dependencias transitivas, por ejemplo, el nombre del curso se guarda en CURSO y no se repite en cada inscripción. Esto describe el núcleo diagramado; no hemos hecho una auditoría formal de los 51 modelos."
    },
    {
        "id":  "30",
        "categoria":  "Indicadores",
        "pregunta":  "¿Qué indicadores muestra el dashboard?",
        "respuesta":  "Muestra el estado diario de asistencia, información del tiempo dedicado a capacitación y un ranking del semestre. Estos indicadores ayudan a supervisar la operación."
    },
    {
        "id":  "31",
        "categoria":  "Seguridad",
        "pregunta":  "¿Qué medidas de seguridad tiene SOFI y cómo se recupera ante un incidente?",
        "respuesta":  "La aplicación usa HTTPS mediante Traefik, autenticación con código temporal, JWT, roles y límite de peticiones. En el VPS están activos el firewall UFW y fail2ban. Ante un incidente se revisan los registros y, si es necesario, se restaura el servidor desde uno de los siete backups automáticos o la base desde un backup SQL disponible. El informe detectó el puerto 5432 publicado; su cierre debe comprobarse antes de afirmar que PostgreSQL está aislado."
    },
    {
        "id":  "32",
        "categoria":  "Beneficiarios",
        "pregunta":  "¿A quién beneficia la plataforma?",
        "respuesta":  "A los 52 practicantes, que pueden consultar sus registros y avances; a evaluadores y administradores, que gestionan información según sus permisos; y a APM, que obtiene información centralizada y trazable."
    },
    {
        "id":  "33",
        "categoria":  "Seguridad",
        "pregunta":  "¿Qué validaciones de acceso implementaron?",
        "respuesta":  "Agrupamos cinco controles principales: correo y cuenta activa, código temporal de seis dígitos, JWT válido, vigencia de cuenta y sesión, y autorización por roles y permisos. Cinco describe etapas de control, no cinco funciones de código."
    },
    {
        "id":  "34",
        "categoria":  "Diagnóstico",
        "pregunta":  "¿Por qué usaron tres ramas de Ishikawa y no las seis M?",
        "respuesta":  "Agrupamos las ocho causas encontradas en personas, procedimientos y recursos digitales. No añadimos ramas sin una causa respaldada por el diagnóstico. Bajo la clasificación clásica, el software también podría ubicarse en Maquinaria; esa reclasificación no altera la causa identificada."
    },
    {
        "id":  "35",
        "categoria":  "Seguridad",
        "pregunta":  "¿Qué es RBAC y cómo se aplica en SOFI Web?",
        "respuesta":  "RBAC significa control de acceso basado en roles. En SOFI Web el criterio es la función de cada usuario: Owner administra roles y auditoría; Admin gestiona practicantes, asistencia, cursos y proyectos; Evaluador registra calificaciones; y Practicante consulta su perfil y avance. Tras validar el JWT, los guards de NestJS comprueban el rol o los permisos exigidos por cada ruta y rechazan la operación si faltan. La web oculta opciones sin permiso, pero la autorización real la realiza la API."
    }
];
