import app from "./app.js";
import connectDb from "./db/connectDb.js";

const port = process.env.PORT || 4000;

connectDb()
    .then(() => {
        app.listen(port, () => {
            console.log(`Server is running on port: ${port}`);
        });
    })
    .catch((error) => {
        console.log(
            "Failed to start server due to database connection error:",
            error
        );
    });