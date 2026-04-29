import express from "express"
import fs from "fs"
import crypto from "crypto"

const app = express()

app.use(express.json())

app.post("/recipe/create", (req, res) => {
    const { name, ingredients, steps } = req.body

    if(!name || !ingredients || !steps){
        return res.status(400).json({message: "Bad request"})
    }

    if(!Array.isArray(ingredients) || !Array.isArray(steps)){
        return res.status(400).json({
            message: "Ingredients and steps must be arrays"
        })
    }

    if(!fs.existsSync("db.json")){
        fs.writeFileSync("db.json", "[]")
    }

    const recipes = JSON.parse(fs.readFileSync("db.json", "utf-8"))

    const recipe ={
        id: crypto.randomBytes(5).toString("hex"),
        name, 
        ingredients, 
        steps
    }

    recipes.push(recipe)

    fs.writeFileSync("db.json", JSON.stringify(recipes, null, 2))

    return res.json({message: "Recipe has been logged"})
})

app.get("/recipe/view", (req, res) => {
    const recipes = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    const { ingredient, name, id } = req.query

    if(id){
        const recipe = recipes.find((r) => r.id == id)
        return res.json(recipe)
    }

    if(!ingredient && !name){
        return res.json(recipes)
    }

    if(name){
        const recipe = recipes.filter((r) => r.name == name)
        return res.json(recipe)
    }

    if(ingredient){
        const recipe = recipes.filter((r) => r.ingredients.includes(ingredient))
        return res.json(recipe)
    }
})

app.patch("/recipe/update/:id", (req, res) => {
    const recipes = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    const id = req.params.id
    const { name, ingredients, steps } = req.body

    const recipe = recipes.find((r) => r.id == id)

    if(!recipe){
        return res.status(404).json({message: "Reciepe not found"})
    }

    if(!name && !ingredients && !steps){
        return res.status(400).json({message: "Bad request"})
    }

    if(name){
        recipe.name = name
    }

    if(ingredients){
        if(Array.isArray(ingredients)){
            recipe.ingredients.push(...ingredients)
        } else {
            recipe.ingredients.push(ingredients)
        }
    }

    if(steps){
        if(Array.isArray(steps)){
            recipe.steps.push(...steps)
        } else {
            recipe.steps.push(steps)
        }
    }

    fs.writeFileSync("db.json", JSON.stringify(recipes, null, 2))

    return res.json({message: "Recipe has been updated", recipe})
})

app.delete("/recipe/delete/:id", (req, res) => {
    const recipes = JSON.parse(fs.readFileSync("db.json", "utf-8"))
    const id = req.params.id

    const recipe = recipes.find((r) => r.id == id)

    if(!recipe){
        return res.status(404).json({message: "Recipe not found"})
    }

    const delRecipe = recipes.filter((r) => r.id !== id)

    fs.writeFileSync("db.json", JSON.stringify(delRecipe, null, 2))

    return res.json({message: "Recipe has been deleted"})
})

app.listen(3000, () => {
    console.log("server is running")    
})