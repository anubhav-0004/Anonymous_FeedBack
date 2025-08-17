import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";


export async function POST(request: Request) {
    if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405 });
    }

    await dbConnect();

    try {
        const { username, code } = await request.json();

        if (!code) {
            return new Response("Verification code is required", { status: 400 });
        }

        const user = await UserModel.findOne({ username: username, verifyCode: code, verifyCodeExpiry: { $gt: new Date() } });

        if (!user) {
            return new Response("Invalid username or verification code", { status: 404 });
        }

        user.isVerified = true;
        user.verifyCode = ""; // Clear the verification code after successful verification
        await user.save();

        return new Response("User verified successfully", { status: 200 });
    } catch (error) {
        console.error("Error connecting to the database:", error);
        return new Response("Internal Server Error in verifying user", { status: 500 });
    }
}