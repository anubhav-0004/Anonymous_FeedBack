import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import { User } from "next-auth";
import mongoose from "mongoose";

export async function DELETE(request: Request, { params }: { params: { messageid: string } }) {
  if (request.method !== "DELETE") {
    return new Response("Method Not Allowed", { status: 405 });
  }
  const messageId = params.messageid;
  await dbConnect();
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return new Response("Unauthorized", { status: 401 });
  }
  const user: User = session?.user as User;
  try {
    const updatedResult = await UserModel.updateOne(
      { _id: user._id },
      { $pull: { messages: { _id: new mongoose.Types.ObjectId(messageId) } } }
    );
    if(updatedResult.modifiedCount === 0) {
      return new Response("Message not found", { status: 404 });
    }
    return new Response("Message deleted", { status: 200 });

  } catch (error) {
    console.error("Error deleting message:", error);
    return new Response("Could not delete message", { status: 500 });
  }
}
