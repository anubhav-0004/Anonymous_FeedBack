"use client";
import MessageCard from "@/components/MessageCard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Message } from "@/model/User";
import { acceptMessageSchema } from "@/schemas/acceptMessageSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { Loader2, RefreshCcw } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import UserModel from "@/model/User";

const page = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSwitching, setIsSwitching] = useState<boolean>(false);
  const handleDeleteMessage = (messageId: string) => {
    setMessages(messages.filter((message) => message._id !== messageId));
  };
  const { data: session } = useSession();

  const form = useForm({
    resolver: zodResolver(acceptMessageSchema),
  });
  const { register, watch, setValue } = form;
  const acceptMessages = watch("acceptMessages");

  const fetchAcceptMessage = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/accept-messages");
      setValue("acceptMessages", response?.data?.isAcceptingMessages);
    } catch (error) {
      console.log("Error fetching accept messages:", error);
      toast.error("Failed to fetch accept messages");
    } finally {
      setLoading(false);
    }
  }, [setValue]);

  const fetchAllMessages = useCallback(
    async (refresh: boolean = false) => {
      setLoading(true);
      setIsSwitching(false);
      try {
        const response = await axios.get("/api/get-messages");
        setMessages(response?.data?.messages || []);
        if (refresh) {
          toast.success("Messages refreshed successfully");
        }
      } catch (error) {
        console.log("Error fetching messages:", error);
        toast.error("Failed to fetch messages");
      } finally {
        setLoading(false);
        setIsSwitching(false);
      }
    },
    [setLoading, setMessages]
  );

  useEffect(() => {
    if (!session || !session?.user) {
      return;
    }
    fetchAllMessages();
    fetchAcceptMessage();
  }, [session, setValue, fetchAcceptMessage, fetchAllMessages]);

  const handleSwitchChange = async () => {
    try {
      const response = await axios.post("/api/accept-messages", {
        acceptMessages: !acceptMessages,
      });
      setValue("acceptMessages", !acceptMessages);
      toast.success("Successfully updated message acceptance");
    } catch (error) {
      toast.error("Failed to update message acceptance");
    }
  };

  const username  = session?.user?.username;
  const baseUrl = `${window.location.protocol}//${window.location.host}`;
  const userProfileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(userProfileUrl);
    toast.success("Profile URL copied to clipboard");
  };

  if (!session || !session?.user) {
    return <div>Please log in to access this page</div>;
  }

  return (
    <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white dark:bg-white/20 rounded w-full max-w-6xl md:min-h-[80vh]">
      <h1 className="text-4xl font-bold mb-4">User Dashboard</h1>
      <div className="mb-4">
        <h2 className="text-lg mb-2 font-semibold">Copy Your Unique Link</h2>
        <div className="flex items-center">
          <input
            type="text"
            value={userProfileUrl}
            disabled
            className="input input-bordered border-gray-300 w-full p-2 mr-2"
          />
          <Button onClick={copyToClipboard}>Copy</Button>
        </div>
      </div>
      <div className="mb-4">
        <Switch
          {...register("acceptMessages")}
          checked={acceptMessages}
          onCheckedChange={handleSwitchChange}
          disabled={isSwitching}
        />
        <span className="ml-2">
          {" "}
          Accept Messages:{acceptMessages ? "On" : "Off"}
        </span>
      </div>

      {/* Separator Line */}
      <div className="w-full h-1 bg-gray-500" />
      <Button
        className="mt-4"
        variant="outline"
        onClick={(e) => {
          e.preventDefault();
          fetchAllMessages(true);
        }}
      >
        {
          loading ? (<Loader2 className="w-4 h-4 animate-spin" />) : (<RefreshCcw className="w-4 h-4" />)
        }
      </Button>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
          {
            messages.length > 0 ? (
              messages.map((message, index) => (
                <MessageCard key={message.id} message={message} onDelete={handleDeleteMessage} />
              ))
            ) : (
              <p>No messages found</p>
            )
          }
      </div>
    </div>
  );
};

export default page;
