import dotenv from 'dotenv'
import express from 'express'
import { MongoClient, ObjectId, ServerApiVersion } from 'mongodb'

dotenv.config();

const app = express();
app.use(express.json());
const PORT = 3000;

const uri = process.env.MONGO_DB_URI

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors:true
    }
})

// Middleware para conectar a MongoDB
const conectDB = async (req, res, next) => {
    try {
        await client.connect();
        req.db = client.db("Paw_Potrol");
        req.products = req.db.collection("mascotas");
        console.log("Midlleware: Conectado a MongoDB");
        next();

    } catch (error) {
        console.error("Error al conectar a MongoDB:", error);
        res.status(500).json({ success: false, error: "Error al conectar" });
    }
};

//Middleware para cerrar la conexión a MongoDB
const closeDB = (req, res, next) => {
    res.on('finish', async () => {
        try {
            await client.close();
            console.log("Midlleware: Conexión a MongoDB cerrada");
        } catch (error) {
            console.error("Error al cerrar la conexión a MongoDB:", error.message);
            
        }
    });
    next();
}

// GET - OBTENER DATOS
app.get('/Menu', conectDB, closeDB, async (req, res) => {
    try {
        const list = await req.products.find().toArray();
        res.json({ success: true, data: list });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// CONFIGURACION DE POST

app.post('/Menu', conectDB, closeDB, async (req, res) => {
    try {
        const result = await req.products.insertOne(req.body);
        res.json({ success: true, message: "Producto creado", insertedId: result.insertedId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// CONFIGURACION DE PUT

app.put('/Menu/:id', conectDB, closeDB, async (req, res) => {
    try {
        const result = await req.products.updateOne(
            {_id: new ObjectId(req.params.id)},
            {$set: req.body}
        );
        if (result.matchedCount === 0) {
            res.status(404).json({ success: false, message: "Producto no encontrado" });
        } else {
            res.json({ success: true, message: "Producto actualizado", modifiedCount: result.modifiedCount });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });     
    }
});

// CONFIGURACION DE DELETE

     app.delete('/Menu/:id', conectDB, closeDB, async (req, res) => {
    try {
        const result = await req.products.deleteOne(
            {_id: new ObjectId(req.params.id)});

        if (result.deletedCount === 0) {
            res.status(404).json({ success: false, message: "Producto no encontrado" });
        } else {
            res.json({ success: true, message: "Producto eliminado", deletedCount: result.deletedCount });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });     
    }
});

app.listen(PORT, () => {
    console.log(`Servidor escuchando en el puerto http://localhost:${PORT}`);
}); 