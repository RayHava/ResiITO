# ResiITO — Frontend

Interfaz web de ResiITO (React 19 + Vite + React Router).

La documentación completa del proyecto (cómo arrancarlo, base de datos, variables de entorno, roles y despliegue) está en el **[README principal](../README.md)**.

## Comandos

```bash
npm install       # dependencias
npm run dev       # desarrollo en http://localhost:5173 (requiere el backend en el puerto 3000)
npm run build     # compila a dist/
npm start         # sirve dist/ (producción)
npm run lint      # revisa el código con oxlint
```

En desarrollo `VITE_API_URL` va vacía: Vite redirige `/api` al backend. En producción debe apuntar al dominio del backend y se incrusta al compilar (ver [DESPLIEGUE.md](../DESPLIEGUE.md)).
