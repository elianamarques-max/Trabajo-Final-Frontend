# Usar imagen base de Nginx Alpine
FROM nginx:alpine

# Copiar archivos estáticos a la carpeta de Nginx
COPY index.html /usr/share/nginx/html/
COPY login.html /usr/share/nginx/html/
COPY script.js /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/

# Copiar configuración personalizada de Nginx que escucha en el puerto 8080
COPY nginx.conf /etc/nginx/nginx.conf

# Exponer puerto 8080 (Cloud Run requiere este puerto)
EXPOSE 8080

# Ejecutar Nginx en primer plano
CMD ["nginx", "-g", "daemon off;"]
