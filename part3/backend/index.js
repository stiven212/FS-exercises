require('dotenv').config()
const express = require('express')
const app = express()
var morgan = require('morgan')
// const cors = require('cors')

// app.use(morgan('tiny'))
app.use(express.json())
// app.use(cors())
app.use(express.static('dist'))

const Person = require('./models/person')

app.get('/info', (request, response) => {
    const date = new Date();
    Person.find({}).then(persons => {
        // response.json(persons)
        response.send(`<p>Phonebook has info for ${persons.length} people <br/> ${date}</p>  `)
    })
})

app.get('/api/persons', (request, response) => {
    Person.find({}).then(persons => {
        response.json(persons)
    })
})

app.get('/api/persons/:id', (request, response, next) => {
    Person.findById(request.params.id)
        .then(person => {
            if (person) {
                response.json(person)
            } else {
                response.status(404).end()
            }
        })
        .catch(error => next(error))
})

app.delete('/api/persons/:id', (request, response, next) => {
    Person.findByIdAndDelete(request.params.id)
        .then(result => {
            console.log(result)
            response.status(204).end()
        })
        .catch(error => next(error))
})

// const generateId = (max) => {

//     return Math.floor(Math.random() * max);

// }

morgan.token('body', (req) => {
    // Solo mostrar el cuerpo si es una solicitud POST y tiene datos
    if (req.method === 'POST' && req.body) {
        return JSON.stringify(req.body);
    }
    return ''; // Devuelve vacío para otros métodos como GET
});

app.use(morgan(':method :url :status :res[content-length] - :response-time ms | Body: :body'));

app.post('/api/persons', (request, response, next) => {
    const body = request.body
    console.log(body)
    if (!body.name || !body.number) {
        return response.status(400).json({
            error: 'Falta el nombre o el número'
        })
    }


    const person = new Person({
        name: body.name,
        number: body.number,
    })


    person.save().then(savedPerson => {
        response.json(savedPerson)
    })
        .catch((error) => next(error))


})

app.put('/api/persons/:id', (request, response, next) => {
    const { name, number } = request.body

    Person.findById(request.params.id)
        .then((person) => {
            if (!person) {
                return response.status(404).end()
            }

            person.name = name
            person.number = number

            return person.save().then((updatePerson) => {
                response.json(updatePerson)
            })
        })
        .catch((error) => next(error))
})

const unknownEndpoint = (request, response) => {
    response.status(404).send({ error: 'unknown endpoint' })
}


const errorHandler = (error, request, response, next) => {
    console.error(error.message)

    if (error.name === 'CastError') {
        return response.status(400).send({ error: 'malformatted id' })
    } else if (error.name === 'ValidationError') {
        return response.status(400).json({ error: error.message })
    }

    next(error)
}

app.use(unknownEndpoint)
app.use(errorHandler)



const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
