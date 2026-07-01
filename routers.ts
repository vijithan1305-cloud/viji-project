import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { storagePut } from "./storage";
import { createFile, getUserFiles, deleteFile, createFavoriteLocation, getUserFavoriteLocations, deleteFavoriteLocation } from "./db";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  files: router({
    upload: protectedProcedure
      .input(z.object({
        filename: z.string().min(1),
        mimeType: z.string().min(1),
        fileData: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.fileData, 'base64');
        const fileSize = buffer.length;
        
        const { key, url } = await storagePut(
          `users/${ctx.user.id}/${input.filename}`,
          buffer,
          input.mimeType
        );
        
        await createFile({
          userId: ctx.user.id,
          filename: input.filename,
          mimeType: input.mimeType,
          fileSize,
          storageKey: key,
          url,
          description: input.description,
        });
        
        return { success: true, url, key };
      }),
    
    list: protectedProcedure
      .query(async ({ ctx }) => {
        return await getUserFiles(ctx.user.id);
      }),
    
    delete: protectedProcedure
      .input(z.object({ fileId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteFile(input.fileId, ctx.user.id);
        return { success: true };
      }),
  }),
  
  favorites: router({
    add: protectedProcedure
      .input(z.object({
        location: z.string().min(1),
        latitude: z.string().min(1),
        longitude: z.string().min(1),
        nickname: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createFavoriteLocation({
          userId: ctx.user.id,
          location: input.location,
          latitude: input.latitude,
          longitude: input.longitude,
          nickname: input.nickname,
        });
        return { success: true };
      }),
    
    list: protectedProcedure
      .query(async ({ ctx }) => {
        return await getUserFavoriteLocations(ctx.user.id);
      }),
    
    delete: protectedProcedure
      .input(z.object({ locationId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteFavoriteLocation(input.locationId, ctx.user.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
