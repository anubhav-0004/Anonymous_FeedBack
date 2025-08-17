import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";
import { success } from "zod";

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email, username, password } = await request.json();
    const existingVerifiedUser = await UserModel.findOne({
      email,
      isVerified: true,
    });
    if (existingVerifiedUser) {
      return Response.json(
        {
          success: false,
          message: "Email already registered and verified",
        },
        { status: 400 }
      );
    }

    const existingUnverfiedUser = await UserModel.findOne({ email });
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
    if (existingUnverfiedUser) {
      if (existingUnverfiedUser.isVerified) {
        return Response.json(
          {
            success: false,
            message: "Email already registered and verified",
          },
          { status: 400 }
        );
      } else {
        const hashedPassword = await bcrypt.hash(password, 10);
        const expiryDate = new Date();
        expiryDate.setHours(expiryDate.getHours() + 1); // Set expiry to 1 hour
        existingUnverfiedUser.password = hashedPassword;
        existingUnverfiedUser.verifyCode = verifyCode;
        existingUnverfiedUser.verifyCodeExpiry = expiryDate;
        await existingUnverfiedUser.save();
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const expiryDate = new Date();
      expiryDate.setHours(expiryDate.getHours() + 1); // Set expiry to 1 hour
      const newUser = new UserModel({
        email,
        username,
        password: hashedPassword,
        verifyCode,
        verifyCodeExpiry: expiryDate,
        isVerified: false,
        isAcceptingMessages: true,
        messages: [],
      });

      await newUser.save();

      // Send verification email
      const emailResponse = await sendVerificationEmail(
        email,
        username,
        verifyCode
      );
      if (!emailResponse?.success) {
        return Response.json(
          {
            success: false,
            message:
              emailResponse?.message || "Failed to send verification email",
          },
          { status: 500 }
        );
      } else {
        return Response.json(
          {
            success: true,
            message: "Verification email sent successfully",
          },
          { status: 200 }
        );
      }

      return Response.json(
        {
          success: true,
          message:
            "User registered successfully. Please check your email to verify.",
        },
        { status: 201 }
      );
    }
  } catch (error) {
    console.log("Error in sign-up route:", error);
    return Response.json(
      {
        success: false,
        message: "Error registering user",
      },
      { status: 500 }
    );
  }
}
