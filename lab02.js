//1.2. Realice las siguientes consultas:
//a. Usuarios activos con más de 500 puntos

db.usuarios.find({
  activo: true,
  puntos: { $gt: 500 }
})

  
//b) Usuarios que han comprado el producto “Producto 1” en la última semana  
var hace7dias = new Date()
hace7dias.setDate(hace7dias.getDate() - 7)

db.usuarios.find({
  historial_compras: {
    $elemMatch: {
      producto: "Producto 1",
      fecha: { $gte: hace7dias }
    }
  }
})


//Usuarios con la etiqueta “tag2” y que tienen más de 100 visitas
db.usuarios.find({
  tags: "tag2",
  visitas: { $gt: 100 }
})

//Usuarios con preferencias de color “azul” y que tienen entre 1000 y 2000 amigos
db.usuarios.find({
  "preferencias.color": "azul",
  cantidad_amigos: { $gte: 1000, $lte: 2000 }
})



//1.3. Realice una evaluación del rendimiento de cada consulta.
db.usuarios.find({
  activo: true,
  puntos: { $gt: 500 }
}).explain("executionStats")

var hace7dias = new Date()
hace7dias.setDate(hace7dias.getDate() - 7)

db.usuarios.find({
  historial_compras: {
    $elemMatch: {
      producto: "Producto 1",
      fecha: { $gte: hace7dias }
    }
  }
}).explain("executionStats")


db.usuarios.find({
  tags: "tag2",
  visitas: { $gt: 100 }
}).explain("executionStats")



db.usuarios.find({
  "preferencias.color": "azul",
  cantidad_amigos: { $gte: 1000, $lte: 2000 }
}).explain("executionStats")


//1.4. Diseño de Índices:
//a. Cree un índice compuesto sobre esta colección en los campos activo y puntos.
db.usuarios.createIndex({ activo: 1, puntos: 1 })
//b. Cree un índice compuesto sobre historial_compras.producto y historial_compras.fecha.
db.usuarios.createIndex({ "historial_compras.producto": 1, "historial_compras.fecha": 1 })

//c. Cree un índice compuesto sobre los campos de tags y visitas.
db.usuarios.createIndex({ tags: 1, visitas: 1 })

//d. Cree un índice compuesto sobre el campo embebido color (preferencias) y la cantidad de amigos.

db.usuarios.createIndex({ "preferencias.color": 1, cantidad_amigos: 1 })


//1.5. Realice una evaluación del rendimiento de cada consulta ahora con los índices 
//Consulta de activos con más de 500 puntos.
db.usuarios.find({
  activo: true,
  puntos: { $gt: 500 }
}).explain("executionStats")
//Consulta sobre usuarios que han adquirido el “Producto 1” en la última semana.
var hace7dias = new Date()
hace7dias.setDate(hace7dias.getDate() - 7)

db.usuarios.find({
  historial_compras: {
    $elemMatch: {
      producto: "Producto 1",
      fecha: { $gte: hace7dias }
    }
  }
}).explain("executionStats")

//Consulta sobre usuarios con etiqueta “tag2” y que tienen más de 100 visitas.
db.usuarios.find({
  tags: "tag2",
  visitas: { $gt: 100 }
}).explain("executionStats")
//Consulta sobre los usuarios con preferencia al color azul y que tienen entre 1000 y 2000 amigos.
db.usuarios.find({
  "preferencias.color": "azul",
  cantidad_amigos: { $gte: 1000, $lte: 2000 }
}).explain


db.usuarios.find({
  activo: true,
  puntos: { $gt: 500 },
  visitas: { $gte: 100 },
  tags: { $size: 3 }
}).explain("executionStats")


//Ejercicio 2
db.createCollection("vehiculos")
db.createCollection("peliculas")

db.getCollectionInfos()


//a. Renombrar los campos de la colección a: _id, brand, model, year & price. Apóyese de la instrucción $rename.

db.vehiculos.updateMany(
  {},
  {
    $rename: {
      "Marca-del-Coche": "brand",
      "Modelo-del-Coche": "model",
      "Año-del-Coche": "year",
      "Precio-del-Coche": "price"
    }
  }
)

db.vehiculos.updateMany(
  {},
  {
    $rename: { "Id-del-Coche": "id" }
  }
)


db.vehiculos.updateMany(
  {},
  [
    {
      $set: {
        price: {
          $toDouble: {
            $substr: ["$price", 1, -1]   // quita el primer caracter "$"
          }
        }
      }
    }
  ]
)

//b. Calcular la cantidad de modelos y precio promedio por año por marca. Apóyese de la instrucción aggregate. Exporte su resultado a un JSONArray llamado vehiculos_brand_stats.json.

db.vehiculos.aggregate([
  {
    $group: {
      _id: { brand: "$brand", year: "$year" },
      modelos: { $addToSet: "$model" },
      precio_promedio: { $avg: "$price" }
    }
  },
  {
    $project: {
      _id: 0,
      brand: "$_id.brand",
      year: "$_id.year",
      cantidad_modelos: { $size: "$modelos" },
      precio_promedio: { $round: ["$precio_promedio", 2] }
    }
  },
  { $sort: { brand: 1, year: 1 } },
  { $out: "vehiculos_brand_stats" }
])

db.vehiculos_brand_stats.countDocuments()
db.vehiculos_brand_stats.find().limit(5)
//c. Buscar los 20 vehículos más caros de la década de los 90s. Apóyese de la instrucción aggregate. Exportar a CSV llamado vehiculos_top_models.csv.


db.vehiculos.aggregate([
  { $match: { year: { $gte: 1990, $lte: 1999 } } },
  { $sort: { price: -1 } },
  { $limit: 20 },
  {
    $project: {
      _id: 0,
      brand: 1,
      model: 1,
      year: 1,
      price: 1
    }
  },
  { $out: "vehiculos_top_models" }
])