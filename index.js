// Refactorización del código
import express from 'express'
import dotenv from 'dotenv'
import { MongoClient, ServerApiVersion, ObjectId } from 'mongodb'

dotenv.config();

const app = express();
app.use(express.json()); // Leer JSON
const PORT = 3000;

const uri = process.env.MONGO_DB_URI;

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})

// MIDDLEWARE DE CONEXIÓN
const connectDB = async (req, res, next) => {
    try {
        await client.connect(); // Abre la conexión
        req.db = client.db('Coffe_Peperland'); // Guarda la base de datos en el request
        req.products = req.db.collection('Productos'); // Guarda la colección en el request
        console.log("Middleware: Conectado a MongoDB"); 
        next(); // Si funciona, que pase al siguiente paso
    } catch (error) {
        console.error("Error en la conexión a Mongo", error.message)
        res.status(500).json({success: false, error: "Error en la conexión"})
}}

// MIDDLEWARE DE CERRAR LA CONEXION
const closeDB = (req, res, next) => {
    res.on('finish', async()=>{ // on -> espera a que la respuesta salga
        try {
            await client.close();
            console.log("Middleware: Conexión cerrada")
        } catch (error) {
            console.error("Error cerrando la conexión", error.message)
        }
    })
    next(); // Indiferente de si funciona o no try/catch
}

// GET

app.get('/products', connectDB, closeDB, async (req, res)=>{
    try {
        const list = await req.products.find({}).toArray();
        res.json({success:true, data: list})
    } catch (error) {
        res.status(500).json({success: false, error: error.message})
    }
})



// POST

app.post('/products', connectDB, closeDB, async (req, res)=>{
    try {
        const result = await req.products.insertOne(req.body);
        res.json({success:true, message: "Producto creado", insertID: result.insertID})
    } catch (error) {
        res.status(500).json({success: false, error: error.message})
    }
})

// PUT

app.put('/products/:id', connectDB, closeDB, async (req, res)=>{
    try {
        const result = await req.products.updateOne({_id: new ObjectId(req.params)},
        { $set: req.body }
    )
        if (result.matchedCount === 0) {
            res.status(404).json({success: false, message: "Producto no encontrado"})    

        } else {
            res.json({success:true, message: "Producto actualizado", modifiedCount: modifiedCount})
        }
    } catch (error) {
        res.status(500).json({success: false, error: error.message})

    }
})

// DELETE

app.delete('/products/:id', connectDB, closeDB, async (req, res)=>{
    try {
        const result = await req.products.deleteOne({_id: new ObjectId(req.params.id)})
        if (result.deleteCount === 0) {
            res.status(404).json({success: false, message: "Producto a borrar no encontrado"})       

        } else {
            res.json({success:true, message: "Producto eliminado", deleteCount: deleteCount})
        }
    } catch (error) {
        res.status(500).json({success: false, error: error.message})

    }
})

// LISTEN

app.listen(PORT, ()=>{
    console.log(`🚀 Servidor CRUD corriendo en http://localhost:${PORT}`)
    console.log(`GET        .../products        - Obtener todos los productos`)
    console.log(`POST       .../products        - Actualizar los productos`)
    console.log(`PUT        .../products/:id    - Modificar los productos`)
    console.log(`DELETE     .../products/:id    - Borrar los productos`)

})

