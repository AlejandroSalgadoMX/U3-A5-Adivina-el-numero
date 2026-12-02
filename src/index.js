/*
npm init -y                       Crear el proyecto
npm install express cors dotenv   Instalar dependencias
package.json -> "type": "module" y comando "dev"
*/

import "dotenv/config";
import app from "./app.js";

//Arrancar el servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
