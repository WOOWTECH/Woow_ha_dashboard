import { create } from "zustand";
import type { UIStore, ModalType } from "./types";

export const useUIStore = create<UIStore>((set) => ({
  activeModal: null,
  selectedEntityId: null,
  selectedDeviceId: null,
  editingField: null,
  isEditing: false,

  openEntityModal: (entityId: string) => {
    set({
      activeModal: "entity",
      selectedEntityId: entityId,
      selectedDeviceId: null,
      editingField: null,
      isEditing: false,
    });
  },

  openDeviceModal: (deviceId: string) => {
    set({
      activeModal: "device",
      selectedEntityId: null,
      selectedDeviceId: deviceId,
      editingField: null,
      isEditing: false,
    });
  },

  closeModal: () => {
    set({
      activeModal: null,
      selectedEntityId: null,
      selectedDeviceId: null,
      editingField: null,
      isEditing: false,
    });
  },

  setEditingField: (field: string | null) => {
    set({
      editingField: field,
      isEditing: field !== null,
    });
  },

  reset: () => {
    set({
      activeModal: null,
      selectedEntityId: null,
      selectedDeviceId: null,
      editingField: null,
      isEditing: false,
    });
  },
}));

// Selector hooks
export const useActiveModal = () => {
  return useUIStore((state) => state.activeModal);
};

export const useSelectedEntity = () => {
  return useUIStore((state) => state.selectedEntityId);
};

export const useSelectedDevice = () => {
  return useUIStore((state) => state.selectedDeviceId);
};

export const useIsEditing = () => {
  return useUIStore((state) => state.isEditing);
};

export const useEditingField = () => {
  return useUIStore((state) => state.editingField);
};
