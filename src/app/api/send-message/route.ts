import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import {Message} from "@/model/User";

export async function POST(request: Request) {
    if( request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405 });
    }

    await dbConnect();
    const {username, content} = await request.json();
    try {
        const user = await UserModel.findOne({ username });
        if (!user) {
            return new Response("User not found", { status: 404 });
        }

        if (!user.isAcceptingMessages) {
            return new Response("User is not accepting messages", { status: 403 });
        }
        if (!content || content.trim() === "") {
            return new Response("Message content cannot be empty", { status: 400 });
        }
        const message = {
            content,
            timestamp: new Date(),
        };
        user.messages.push(message as Message);
        await user.save();
        return new Response("Message sent successfully", { status: 200 });
    } catch (error) {
        console.error("Error in POST /send-message:", error);
        return new Response("Internal Server Error", { status: 500 });
    }
}