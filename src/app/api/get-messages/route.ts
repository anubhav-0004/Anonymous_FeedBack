import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import { User } from "next-auth";
import mongoose from "mongoose";

export async function GET(request: Request) {
  if (request.method !== "GET") {
    return new Response("Method Not Allowed", { status: 405 });
  }
  await dbConnect();
  const session = await getServerSession(authOptions);
  const user: User = session?.user as User;
  try {
    const currUser = await UserModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(user._id) } },
        { $unwind: "$messages" },
        { $sort: { "messages.timestamp": -1 } }, // Sort by timestamp in descending order
        { $group: { _id: "$_id", messages: { $push: "$messages" } } },
    ])
    if (!currUser || currUser.length === 0) {
      return new Response("No user found", { status: 404 });
    }
    return new Response(JSON.stringify({ messages: currUser[0].messages }), { status: 200 });
  } catch (error) {
    console.error("Error getting messages:", error);
    return new Response("Could not get messages", { status: 500 });
  }
}
