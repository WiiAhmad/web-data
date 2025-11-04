"use server";

import * as z from "zod";
import { validatedAction, validatedActionWithUser } from "@/lib/auth/middleware";
import { createPerson, updatePerson, deletePerson, listPersons } from "@/lib/db/queries/person";
import { users } from "@/lib/db/schema/user";

// Schema for person data validation
const PersonSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  bordDate: z.string().min(1, "Birth date is required"),
  bornPlace: z.string().min(1, "Born place is required").max(100, "Born place must be less than 100 characters"),
  address: z.string().min(1, "Address is required"),
  bloodType: z.string().min(1, "Blood type is required"),
  religion: z.string().min(1, "Religion is required"),
  profilepict: z.string().optional().nullable(),
  rt: z.string().min(1, "RT is required"),
  rw: z.string().min(1, "RW is required"),
  kelurahan: z.string().min(1, "Kelurahan is required").max(100, "Kelurahan must be less than 100 characters"),
  kecamatan: z.string().min(1, "Kecamatan is required").max(100, "Kecamatan must be less than 100 characters"),
  city: z.string().min(1, "City is required").max(100, "City must be less than 100 characters"),
  province: z.string().min(1, "Province is required").max(100, "Province must be less than 100 characters"),
  postalCode: z.string().min(1, "Postal code is required").max(20, "Postal code must be less than 20 characters"),
});

// Schema for delete action (simpler validation)
const DeleteSchema = z.object({
  id: z.string().min(1, "Person ID is required"),
});

// Helper function to prepare person data for database
const preparePersonData = (data: z.infer<typeof PersonSchema>, userId: number) => ({
  name: data.name,
  bordDate: new Date(data.bordDate),
  bornPlace: data.bornPlace,
  address: data.address,
  bloodType: data.bloodType,
  religion: data.religion,
  profilepict: data.profilepict || null,
  rt: parseInt(data.rt),
  rw: parseInt(data.rw),
  kelurahan: data.kelurahan,
  kecamatan: data.kecamatan,
  city: data.city,
  province: data.province,
  postalCode: data.postalCode,
  updatedBy: userId,
});

// Create new person
export const createPersonAction = validatedActionWithUser(PersonSchema, async (data: z.infer<typeof PersonSchema>, formData: FormData, user: typeof users.$inferSelect) => {
  try {
    const personData = preparePersonData(data, user.id);
    await createPerson(personData);
    return { success: "Person created successfully" };
  } catch (error) {
    console.error("Error creating person:", error);
    return { error: "Failed to create person. Please try again." };
  }
});

// Update existing person
export const updatePersonAction = validatedActionWithUser(PersonSchema, async (data: z.infer<typeof PersonSchema>, formData: FormData, user: typeof users.$inferSelect) => {
  try {
    const personId = formData.get("id") as string;
    if (!personId) {
      return { error: "Person ID is required for update" };
    }

    const personData = preparePersonData(data, user.id);
    await updatePerson(parseInt(personId), personData);
    return { success: "Person updated successfully" };
  } catch (error) {
    console.error("Error updating person:", error);
    return { error: "Failed to update person. Please try again." };
  }
});

// Delete person
export const deletePersonAction = validatedAction(DeleteSchema, async (data: z.infer<typeof DeleteSchema>, formData: FormData) => {
  try {
    const personId = parseInt(data.id);
    await deletePerson(personId);
    return {
      success: "Person deleted successfully",
      personId: personId
    };
  } catch (error) {
    console.error("Error deleting person:", error);
    return {
      error: "Failed to delete person. Please try again.",
      personId: parseInt(data.id)
    };
  }
});

// Get persons data for client component
export const getPersonsAction = validatedAction(z.object({}), async () => {
  try {
    const persons = await listPersons();
    return { success: true, data: persons };
  } catch (error) {
    console.error("Error fetching persons:", error);
    return {
      success: false,
      error: "Failed to fetch persons. Please try again."
    };
  }
});