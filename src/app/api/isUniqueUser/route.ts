import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import {z} from "zod";
import { userNameValidation } from "@/schemas/signUpSchema";


export const UsernameQuerySchema = z.object({
    username: userNameValidation,
})

export async function GET(request: Request) {

    if(request.method !== "GET") {
        return new Response("Method Not Allowed", { status: 405 });
    }

    await dbConnect();

    try {
        const url = new URL(request.url);
        const username = url.searchParams.get("username");
        if (!username) {
            return new Response("Username is required", { status: 400 });
        }

        const parsed = UsernameQuerySchema.safeParse({ username });
        console.log(username);

        if (!parsed.success) {
            return new Response(parsed.error.message, { status: 400 });
        }

        const userExists = await UserModel.exists({ username: parsed.data.username, isVerified: true });

        if (userExists) {
            return new Response(JSON.stringify({message: "Username already exists"}), { status: 409 });
        }

        return new Response(JSON.stringify({message: "Username is available"}), { status: 200 });
    } catch (error) {
        console.error("Error connecting to the database:", error);
        return new Response("Internal Server Error", { status: 500 });
        
    }
}