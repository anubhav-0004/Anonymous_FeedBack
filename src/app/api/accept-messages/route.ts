import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { User } from "next-auth";

export async function POST(request: Request) {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  await dbConnect();
  const session = await getServerSession(authOptions);
  const user: User | null = session?.user as User | null;

  if (!session || !session.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { acceptMessages } = await request.json();
  if (typeof acceptMessages !== "boolean") {
    return new Response("Invalid request body", { status: 400 });
  }
  try {
    const updatedUser = await UserModel.findByIdAndUpdate(
      user?._id,
      { isAcceptingMessages: acceptMessages },
      { new: true }
    );
    if (!updatedUser) {
      return new Response("Failed to update acceptance", { status: 404 });
    }
    return new Response(
      JSON.stringify({
        message: "Accepted messages updated",
        data: updatedUser,
      }),
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error("Error during toggling accepted messages:", error);
    return new Response("Could not toggle accepted messages", { status: 500 });
  }
}

export async function GET(request: Request) {
  if (request.method !== "GET") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  await dbConnect();
  try {
    const session = await getServerSession(authOptions);
    const user: User | null = session?.user as User | null;
    if (!session || !session?.user) {
      return new Response("You are not authorised", { status: 401 });
    }
    const currUser = await UserModel.findById(user?._id);
    if (!currUser) {
      return new Response("User not found", { status: 404 });
    }
    const acceptanceStatus = currUser?.isAcceptingMessages;
    return new Response(
      JSON.stringify({
        acceptanceStatus,
        "User acceptance status": acceptanceStatus,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.log("Error in getting status of acceptance", error);
    return new Response("Could not get acceptance status", { status: 400 });
  }
}
