"use client"

import { Plus } from "lucide-react"
import { useState, useEffect, useActionState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createPersonAction, updatePersonAction } from "@/app/(dashboard)/dashboard/persons/action"
import { ActionState } from "@/lib/auth/middleware"

interface PersonDialogProps {
  children?: React.ReactNode
  person?: any
  onSuccess?: () => void
}

const initialState: ActionState = { error: '' }

export function PersonDialog({ children, person, onSuccess }: PersonDialogProps) {
  const [open, setOpen] = useState(false)
  const isEdit = !!person
  
  // Use action state for server actions
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    isEdit ? updatePersonAction : createPersonAction, 
    initialState
  )

  // Handle form success
  useEffect(() => {
    if (state.success) {
      setOpen(false)
      onSuccess?.()
    }
  }, [state.success, onSuccess])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Person
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Person" : "Add New Person"}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? "Update person information below." : "Fill in the person information below."}
          </DialogDescription>
        </DialogHeader>
        
        <form action={formAction} className="space-y-6">
          {isEdit && <input type="hidden" name="id" value={person.id} />}
          
          {/* Display server action errors */}
          {state.error && (
            <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
              {state.error}
            </div>
          )}

          {/* Display server action success */}
          {state.success && (
            <div className="p-4 text-sm text-green-600 bg-green-50 border border-green-200 rounded-md">
              {state.success}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                name="name"
                defaultValue={person?.name || ""}
                placeholder="Enter full name"
                required
              />
            </div>

            {/* Birth Date */}
            <div className="space-y-2">
              <Label htmlFor="bordDate">Birth Date *</Label>
              <Input
                id="bordDate"
                name="bordDate"
                type="date"
                defaultValue={person?.bordDate ? new Date(person.bordDate).toISOString().split('T')[0] : ""}
                required
              />
            </div>

            {/* Born Place */}
            <div className="space-y-2">
              <Label htmlFor="bornPlace">Born Place *</Label>
              <Input
                id="bornPlace"
                name="bornPlace"
                defaultValue={person?.bornPlace || ""}
                placeholder="Enter born place"
                required
              />
            </div>

            {/* Blood Type */}
            <div className="space-y-2">
              <Label htmlFor="bloodType">Blood Type *</Label>
              <Select name="bloodType" defaultValue={person?.bloodType || ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Select blood type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A</SelectItem>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="AB">AB</SelectItem>
                  <SelectItem value="O">O</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Religion */}
            <div className="space-y-2">
              <Label htmlFor="religion">Religion *</Label>
              <Select name="religion" defaultValue={person?.religion || ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Select religion" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Islam">Islam</SelectItem>
                  <SelectItem value="Kristen">Kristen</SelectItem>
                  <SelectItem value="Katolik">Katolik</SelectItem>
                  <SelectItem value="Hindu">Hindu</SelectItem>
                  <SelectItem value="Buddha">Buddha</SelectItem>
                  <SelectItem value="Khong Hu Cu">Khong Hu Cu</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* RT */}
            <div className="space-y-2">
              <Label htmlFor="rt">RT *</Label>
              <Input
                id="rt"
                name="rt"
                type="number"
                defaultValue={person?.rt?.toString() || ""}
                placeholder="Enter RT"
                required
              />
            </div>

            {/* RW */}
            <div className="space-y-2">
              <Label htmlFor="rw">RW *</Label>
              <Input
                id="rw"
                name="rw"
                type="number"
                defaultValue={person?.rw?.toString() || ""}
                placeholder="Enter RW"
                required
              />
            </div>

            {/* Kelurahan */}
            <div className="space-y-2">
              <Label htmlFor="kelurahan">Kelurahan *</Label>
              <Input
                id="kelurahan"
                name="kelurahan"
                defaultValue={person?.kelurahan || ""}
                placeholder="Enter kelurahan"
                required
              />
            </div>

            {/* Kecamatan */}
            <div className="space-y-2">
              <Label htmlFor="kecamatan">Kecamatan *</Label>
              <Input
                id="kecamatan"
                name="kecamatan"
                defaultValue={person?.kecamatan || ""}
                placeholder="Enter kecamatan"
                required
              />
            </div>

            {/* City */}
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                name="city"
                defaultValue={person?.city || ""}
                placeholder="Enter city"
                required
              />
            </div>

            {/* Province */}
            <div className="space-y-2">
              <Label htmlFor="province">Province *</Label>
              <Input
                id="province"
                name="province"
                defaultValue={person?.province || ""}
                placeholder="Enter province"
                required
              />
            </div>

            {/* Postal Code */}
            <div className="space-y-2">
              <Label htmlFor="postalCode">Postal Code *</Label>
              <Input
                id="postalCode"
                name="postalCode"
                defaultValue={person?.postalCode || ""}
                placeholder="Enter postal code"
                required
              />
            </div>
          </div>

          {/* Address */}
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Textarea
              id="address"
              name="address"
              defaultValue={person?.address || ""}
              placeholder="Enter full address"
              rows={3}
              required
            />
          </div>

          {/* Profile Picture */}
          <div className="space-y-2">
            <Label htmlFor="profilepict">Profile Picture URL</Label>
            <Input
              id="profilepict"
              name="profilepict"
              defaultValue={person?.profilepict || ""}
              placeholder="Enter profile picture URL (optional)"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : (isEdit ? "Update Person" : "Create Person")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}