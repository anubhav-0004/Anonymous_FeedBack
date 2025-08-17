"use client"
import { verifyCodeSchema } from '@/schemas/verifySchema';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useParams, useRouter } from 'next/navigation';
import React from 'react'
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

const page = () => {
    const router = useRouter();
    const params = useParams();

    const form = useForm({
        resolver: zodResolver(verifyCodeSchema),
      });

    const  submitHandler = async (data: any) => {
        try {
            const response = await axios.post(`/api/verify-code`, {
                username: params.username,
                code: data.code
            });
            toast.success(response.data.message);
            router.replace("sign-in")
        } catch (error) {
            toast.error("Failed to verify code");
            console.log("Error in verify code", error);
        }
    }
  return (
    <div className='flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900'>
      <div className='w-full max-w-md p-8 space-y-8 rounded-lg bg-white shadow-md dark:bg-gray-800'>
        <h2 className='text-2xl font-bold mb-4'>Verify Code</h2>
        <form onSubmit={form.handleSubmit(submitHandler)} className='space-y-4'>
          <div>
            <label htmlFor='code' className='block text-sm font-medium text-gray-700 dark:text-gray-300'>
              Verification Code
            </label>
            <input
              type='text'
              id='code'
              {...form.register('code')}
              className='mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {form.formState.errors.code?.message ?
            <p className='mt-1 text-sm text-red-600'>{form.formState.errors.code?.message}</p> : <p>Enter code: <span className='font-medium dark:text-red-100 font-[cursive]'>{params?.username?.toLocaleString().toUpperCase()}</span></p>}
          </div>
          <button
            type='submit'
            className='w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700'
          >
            Verify
          </button>
        </form>
      </div>
    </div>
  )
}

export default page
