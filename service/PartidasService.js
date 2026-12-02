import { Router } from "express";

const PartidasRouter = Router();

/*
Lista que simula ser la base de datos
*/
const partidas = [
    {
        id: 1,
        jugador: "Carlos",
        numeroSecreto: 7,
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    },
    {
        id: 2,
        jugador: "Ana",
        numeroSecreto: 3,
        intentos: 2,
        estado: "FINALIZADA",
        ganado: true
    }
];

/*
Generacion de IDs
Como no hay base de datos, se usa un contador que siempre aumenta.
Empieza en el ID mas alto que ya existe + 1 y nunca se reutiliza.
*/
let siguienteId = partidas.reduce((max, partida) => Math.max(max, partida.id), 0) + 1;

/*
Genera un numero entero aleatorio entre 1 y 10 (incluidos)
*/
function generarNumeroSecreto() {
    return Math.floor(Math.random() * 10) + 1;
}

/*
Valida que el ID de la ruta sea un numero entero positivo
Regresa el numero si es valido o null si no lo es
*/
function validarId(id) {
    if (!/^\d+$/.test(id)) {
        return null;
    }
    const numero = parseInt(id);
    return numero > 0 ? numero : null;
}

/*
Regresa los campos del body que no estan permitidos
*/
function camposNoPermitidos(body, permitidos) {
    return Object.keys(body).filter(campo => !permitidos.includes(campo));
}


//1. Registrar una nueva partida (solo recibe el jugador)
PartidasRouter.post("/", (request, response) => {
    //Obtener la informacion del body
    const body = request.body ?? {};
    const { jugador } = body;

    //Validaciones
    const camposExtra = camposNoPermitidos(body, ["jugador"]);
    if (camposExtra.length > 0) {
        return response.status(400).json({ error: `Solo se permite el campo jugador. Campos no permitidos: ${camposExtra.join(", ")}` });
    }

    if (jugador === undefined) {
        return response.status(400).json({ error: "El jugador es obligatorio" });
    }

    if (typeof jugador !== "string") {
        return response.status(400).json({ error: "El jugador debe ser un texto" });
    }

    if (jugador.trim() === "") {
        return response.status(400).json({ error: "El jugador no puede estar vacio" });
    }

    if (jugador.trim().length > 50) {
        return response.status(400).json({ error: "El jugador no puede tener mas de 50 caracteres" });
    }

    //Logica
    const nuevaPartida = {
        id: siguienteId++,
        jugador: jugador.trim(),
        numeroSecreto: generarNumeroSecreto(),
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    };

    partidas.push(nuevaPartida);

    //Mandar respuesta
    response.status(201).json({ message: "Partida registrada correctamente", partida: nuevaPartida });
});


//2. Consultar todas las partidas
PartidasRouter.get("/", (request, response) => {
    response.status(200).json(partidas);
});


//3. Adivinar el numero de una partida
PartidasRouter.post("/:id/adivinar", (request, response) => {
    //Obtener id de la ruta
    const id = validarId(request.params.id);

    //Obtener la informacion del body
    const body = request.body ?? {};
    const { numero } = body;

    //Validaciones
    if (id === null) {
        return response.status(400).json({ error: "El ID debe ser un numero entero positivo" });
    }

    const camposExtra = camposNoPermitidos(body, ["numero"]);
    if (camposExtra.length > 0) {
        return response.status(400).json({ error: `Solo se permite el campo numero. Campos no permitidos: ${camposExtra.join(", ")}` });
    }

    if (numero === undefined) {
        return response.status(400).json({ error: "El numero es obligatorio" });
    }

    if (typeof numero !== "number" || !Number.isInteger(numero)) {
        return response.status(400).json({ error: "El numero debe ser un numero entero" });
    }

    if (numero < 1 || numero > 10) {
        return response.status(400).json({ error: "El numero debe estar entre 1 y 10" });
    }

    //Logica
    const partida = partidas.find(partida => partida.id === id);
    if (!partida) {
        return response.status(404).json({ error: "Partida no encontrada" });
    }

    //No permitir jugar en partidas finalizadas
    if (partida.estado === "FINALIZADA") {
        return response.status(400).json({ error: "La partida ya esta finalizada, no se puede seguir jugando" });
    }

    //Incrementar el contador de intentos
    partida.intentos++;

    let message;
    if (numero < partida.numeroSecreto) {
        message = "El número secreto es mayor";
    } else if (numero > partida.numeroSecreto) {
        message = "El número secreto es menor";
    } else {
        partida.estado = "FINALIZADA";
        partida.ganado = true;
        message = "Adivinaste el número";
    }

    //Mandar respuesta
    response.status(200).json({ message, partida });
});


//Exportar archivo
export default PartidasRouter;
