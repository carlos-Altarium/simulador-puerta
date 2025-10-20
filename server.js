import express from "express";
import { MongoClient } from "mongodb";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ✅ CONEXIÓN MONGODB CON TU PASSWORD
const MONGODB_URI = "mongodb+srv://altanis17:limonero2007@cluster0.gktu5ci.mongodb.net/puerta_db?retryWrites=true&w=majority&appName=Cluster0";
let db;

async function connectDB() {
  try {
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db("puerta_db");
    console.log("✅ Conectado a MongoDB Atlas");
    
    await db.collection("registros_puerta").createIndex({ "abierto_at": -1 });
    console.log("✅ Base de datos lista");
  } catch (err) {
    console.error("❌ Error conectando a MongoDB:", err);
  }
}

connectDB();

// Endpoint para abrir puerta
app.post("/api/abrir", async (req, res) => {
  try {
    const descripcion = req.body.descripcion || "Apertura desde simulador";
    const nuevoRegistro = {
      descripcion,
      abierto_at: new Date(),
      timestamp: new Date().toISOString()
    };
    
    const result = await db.collection("registros_puerta").insertOne(nuevoRegistro);
    
    console.log(`🚪 Puerta abierta: ${descripcion} - ${nuevoRegistro.timestamp}`);
    
    res.json({ 
      success: true, 
      id: result.insertedId, 
      message: "Puerta abierta y guardada en la nube",
      timestamp: nuevoRegistro.timestamp
    });
  } catch (err) {
    console.error("Error al insertar:", err);
    res.status(500).json({ error: "Error al guardar en la base de datos" });
  }
});

// Endpoint para obtener registros
app.get("/api/registros", async (req, res) => {
  try {
    const registros = await db.collection("registros_puerta")
      .find({})
      .sort({ abierto_at: -1 })
      .toArray();
    res.json(registros);
  } catch (err) {
    res.status(500).json({ error: "Error obteniendo registros" });
  }
});

// Endpoint para la app móvil - última apertura
app.get("/api/ultima-apertura", async (req, res) => {
  try {
    const ultimaApertura = await db.collection("registros_puerta")
      .find({})
      .sort({ abierto_at: -1 })
      .limit(1)
      .toArray();
    
    res.json(ultimaApertura[0] || null);
  } catch (err) {
    res.status(500).json({ error: "Error obteniendo última apertura" });
  }
});

app.listen(PORT, () => {
  console.log(`🚪 Servidor corriendo en puerto ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
});