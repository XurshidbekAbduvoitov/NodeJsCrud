const http = require("http")
const fs = require("fs")
const path = require("path")
const getBodyData = require("./util")
const uuid = require("uuid")

const dirname = __dirname

const server = http.createServer(async (req, res) => {
    if (req.url === "/") {
        res.end("<h1> Asosiy Sahifa </h1>")
    } else if (req.url === "/students" && req.method === "GET") {
        fs.readFile(path.join(dirname, "Database", "data.json"),
            (err, data) => {
                if (err) throw err
                res.writeHead(200, { "Content-Type": "application/json" })
                res.end(data)
            })
    } else if (req.url === "/students" && req.method === "POST") {
        let students = await getStudents()
        let newStudentBody = await getBodyData(req)
        let { name, age, group } = JSON.parse(newStudentBody)
        let newStudent = {
            id: uuid.v4(),
            name,
            age,
            group
        }
        students.push(newStudent)
        fs.writeFile(path.join(dirname, "Database", "data.json"), JSON.stringify(students), {}, (err) => {
            if (err) throw err
        })
        res.writeHead(201, { "Content-Type": "application/json" })
        res.end(JSON.stringify(newStudent))
    } else if (req.url.match(/\/students\/\w+/) && req.method === "PUT") {
        let students = await getStudents()
        let id = req.url.split("/").pop()
        let findIndex = students.findIndex(student => student.id == id)
        let bodyData = await getBodyData(req)
        let { name, age, group } = JSON.parse(bodyData)
        let changedStudent = {
            name: name ? name : students[findIndex].name,
            age: age ? age : students[findIndex].age,
            group: group ? group : students[findIndex].group
        }
        let newStudents = students.map((student) => {
            if (student.id == id) {
                return {...student,...changedStudent};
            } else {
                return student;
            }
        })
        fs.writeFile(path.join(dirname, "Database", "data.json"), JSON.stringify(newStudents), {}, (err) => {
            if (err) throw err
        })
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify(changedStudent))
    } else if (req.url.match(/\/students\/\w+/) && req.method === "DELETE") {
        let students = await getStudents()
        let id = req.url.split("/").pop()
        let findIndex = students.findIndex(student => student.id == id)
        students.splice(findIndex, 1)
        fs.writeFile(path.join(dirname, "Database", "data.json"), JSON.stringify(students), {}, (err) => {
            if (err) throw err
        })
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify(students))
    } else {
        res.writeHead(404, { "Content-Type": "text/html" })
        res.end("<h1> 404 Not Found </h1>")
    }
})

async function getStudents() {
    return new Promise((resolve, reject) => {
        fs.readFile(path.join(dirname, "Database", "data.json"),
            (err, data) => {
                if (err) reject(err)
                resolve(JSON.parse(data))
            })
    })
}
