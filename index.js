// Importa las bases de datos
import dotenv from 'dotenv' // Datos sensibles
import { MongoClient, ObjectId, ServerApiVersion } from 'mongodb' // Telefono para llamar a mongodb
import express from 'express' // Puente de comunicación

dotenv.config();

const app = express();
const PORT = 3000;

const uri = process.env.MONGO_DB_URI;

// Copiar y pegar siempre
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true
    }
})

/**/

// GET - obtener datos

app.get('/posts', async (req, res) => {
    try {
        await client.connect(); // Establecer la conexión
        const database = client.db("Coffe_Peperland") // Seleccionar Base de datos
        const posts = database.collection("Productos") // Seleccionar colección
        const list = await posts.find({}).toArray(); // Trae todos los documentos de la colección en formato array
        res.json({success:true, data: list}) // Convierte en json

    } catch (error) {
        res.status(500).json({success:false, error: error.message}) // Error 500 manda mensage de error

    } finally{
        await client.close() // Cierra la conexión
    }

}) // Path/ dirección/ ruta


// POST - Crear datos

app.post('/post', express.json(), async (req, res) => {
    try {
        await client.connect(); // Establecer la conexión
        const database = client.db("Coffe_Peperland") // Seleccionar Base de datos
        const posts = database.collection("Productos") // Seleccionar colección
        const result = await posts.insertOne(req.body)
        res.json({success:true, insertId: result.insertedId}) // Convierte en json
        }        
    catch(error){
        res.status(500).json({success:false, error: error.message}) // Error 500 manda mensage de error
    }
    finally{
        await client.close() // Cierra la conexión
    }
})

// UPDATE - Actualizar datos

app.put('/posts/:id',express.json(), async (req ,res) => {
    try {
        await client.connect(); // Establecer la conexión
        const database = client.db("Coffe_Peperland") // Seleccionar Base de datos
        const posts = database.collection("Productos") // Seleccionar colección

        const result = await posts.updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body } // Actualiza solo los cambios elegidos según el requestBody
        );

        if (result.matchedCount === 0) {
            res.status(404).json({success: false, message: "Producto no encontrado"})
        } else {
            res.json({success: true, message: "Se actualizo el registro", modifiedCount: result.modifiedCount})
        }

    } catch (error) {
        res.status(500).json({success:false, error: error.message}) // Error 500 manda mensage de error

    } finally {
        await client.close() // Cierra la conexión
    }
})

// DELETE - Borrar datos

app.delete('/posts/:id', async (req, res) => {
    try {
        await client.connect(); // Establecer la conexión
        const database = client.db("Coffe_Peperland") // Seleccionar Base de datos
        const posts = database.collection("Productos") // Seleccionar colección

        const result = await posts.deleteOne({
            _id: new ObjectId(req.params.id)
        })

        if(result.deletedCount === 0){
            res.status(404).json({success: true, message: "Producto no encontrado, vayase señor Cuesta"})
        } else{
            res.json({success: true, message: "Registro eliminado eliminado", deletedCount: result.deletedCount}
            )
        } 
        } catch (error) {
        res.status(500).json({success:false, error: error.message}) // Error 500 manda mensage de error

        } finally{
        await client.close() // Cierra la conexión

        }
})

app.listen(PORT, ()=>{
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
})      // Mensage en consola del puerto