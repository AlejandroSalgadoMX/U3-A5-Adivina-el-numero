/*
Importar todas las librerias para nuestro proyecto
*/
import express from "express";
import cors from "cors";

import PartidasRouter from "../service/PartidasService.js";

/*
Crear la instancia de express
*/
const app = express();

/*
Configurar cors para permitir peticiones desde el frontend
*/
app.use(cors());

/*
Configurar express para que pueda recibir datos en formato json
*/
app.use(express.json());

/*
Ruta de prueba
*/
app.get("/", (request, response) => {
    response.send("API de partidas de adivinanzas funcionando");
});

/*
Rutas de partidas
*/
app.use("/partidas", PartidasRouter);

/*
Manejo de JSON mal formado en el body
*/
app.use((error, request, response, next) => {
    if (error.type === "entity.parse.failed") {
        return response.status(400).json({ error: "El body debe ser un JSON valido" });
    }
    response.status(500).json({ error: "Error interno del servidor" });
});

export default app;
