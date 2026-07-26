import jwt from "jsonwebtoken";

const generateToken=(user)=>{
    return jwt.sign({
        id:user.id,
        role:user.role,
        email:user.email
        },process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRE});
}

// const user = {
//     "id":1,
//     "role":"Admin",
//     "email":"admin@test.com"
// }
// console.log(generateToken(user))

export default generateToken;