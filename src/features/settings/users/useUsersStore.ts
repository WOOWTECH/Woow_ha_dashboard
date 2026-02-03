import { create } from "zustand";
import type { Connection } from "home-assistant-js-websocket";

// Types
export interface HAUser {
  id: string;
  username: string;
  name: string | null;
  is_owner: boolean;
  is_active: boolean;
  local_only: boolean;
  system_generated: boolean;
  group_ids: string[];
  credentials: { type: string }[];
}

export interface HAPerson {
  id: string;
  name: string;
  user_id: string | null;
  picture: string | null;
  device_trackers: string[];
}

export interface CreateUserPayload {
  username: string;
  password: string;
  name?: string;
  local_only?: boolean;
  group_ids?: string[];
}

export interface CreateCredentialPayload {
  user_id: string;
  username: string;
  password: string;
}

export interface UpdateUserPayload {
  name?: string;
  local_only?: boolean;
  group_ids?: string[];
  is_active?: boolean;
}

interface UsersState {
  users: HAUser[];
  persons: HAPerson[];
  isLoading: boolean;
  error: string | null;
  selectedUserId: string | null;
  isAddModalOpen: boolean;
  isPanelOpen: boolean;
}

interface UsersActions {
  fetchUsers: (conn: Connection) => Promise<void>;
  fetchPersons: (conn: Connection) => Promise<void>;
  fetchAll: (conn: Connection) => Promise<void>;
  createUser: (conn: Connection, payload: CreateUserPayload) => Promise<HAUser>;
  updateUser: (conn: Connection, userId: string, payload: UpdateUserPayload) => Promise<void>;
  deleteUser: (conn: Connection, userId: string) => Promise<void>;
  createPerson: (conn: Connection, name: string, userId?: string) => Promise<HAPerson>;
  setSelectedUserId: (userId: string | null) => void;
  setAddModalOpen: (open: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  getUserRole: (user: HAUser) => "owner" | "admin" | "user";
  getPersonForUser: (userId: string) => HAPerson | undefined;
  reset: () => void;
}

type UsersStore = UsersState & UsersActions;

const initialState: UsersState = {
  users: [],
  persons: [],
  isLoading: false,
  error: null,
  selectedUserId: null,
  isAddModalOpen: false,
  isPanelOpen: false,
};

// Admin group ID in Home Assistant
const ADMIN_GROUP_ID = "system-admin";

export const useUsersStore = create<UsersStore>((set, get) => ({
  ...initialState,

  fetchUsers: async (conn: Connection) => {
    try {
      const users = await conn.sendMessagePromise<HAUser[]>({
        type: "config/auth/list",
      });
      set({ users });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch users";
      set({ error: message });
      throw error;
    }
  },

  fetchPersons: async (conn: Connection) => {
    try {
      const result = await conn.sendMessagePromise<{ storage: HAPerson[] }>({
        type: "person/list",
      });
      set({ persons: result.storage || [] });
    } catch (error) {
      // Persons might not be available, non-fatal
      console.warn("Failed to fetch persons:", error);
    }
  },

  fetchAll: async (conn: Connection) => {
    set({ isLoading: true, error: null });
    try {
      await Promise.all([
        get().fetchUsers(conn),
        get().fetchPersons(conn),
      ]);
    } finally {
      set({ isLoading: false });
    }
  },

  createUser: async (conn: Connection, payload: CreateUserPayload) => {
    try {
      // Step 1: Create the user entity
      const result = await conn.sendMessagePromise<{ user: HAUser }>({
        type: "config/auth/create",
        name: payload.name || payload.username,
        local_only: payload.local_only || false,
        group_ids: payload.group_ids || [],
      });

      const user = result.user;

      // Step 2: Create login credentials for the user
      try {
        await conn.sendMessagePromise({
          type: "config/auth_provider/homeassistant/create",
          user_id: user.id,
          username: payload.username,
          password: payload.password,
        });
      } catch (credError) {
        // If credential creation fails, delete the user we just created
        try {
          await conn.sendMessagePromise({
            type: "config/auth/delete",
            user_id: user.id,
          });
        } catch {
          // Ignore cleanup error
        }
        throw credError;
      }

      // Refresh user list
      await get().fetchUsers(conn);

      return user;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create user";
      set({ error: message });
      throw error;
    }
  },

  updateUser: async (conn: Connection, userId: string, payload: UpdateUserPayload) => {
    try {
      await conn.sendMessagePromise({
        type: "config/auth/update",
        user_id: userId,
        ...payload,
      });

      // Refresh user list
      await get().fetchUsers(conn);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update user";
      set({ error: message });
      throw error;
    }
  },

  deleteUser: async (conn: Connection, userId: string) => {
    try {
      await conn.sendMessagePromise({
        type: "config/auth/delete",
        user_id: userId,
      });

      // Close panel if deleted user was selected
      if (get().selectedUserId === userId) {
        set({ selectedUserId: null, isPanelOpen: false });
      }

      // Refresh user list
      await get().fetchUsers(conn);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete user";
      set({ error: message });
      throw error;
    }
  },

  createPerson: async (conn: Connection, name: string, userId?: string) => {
    try {
      const result = await conn.sendMessagePromise<HAPerson>({
        type: "person/create",
        name,
        user_id: userId || null,
        device_trackers: [],
      });

      // Refresh persons list
      await get().fetchPersons(conn);

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create person";
      set({ error: message });
      throw error;
    }
  },

  setSelectedUserId: (userId: string | null) => {
    set({ selectedUserId: userId, isPanelOpen: userId !== null });
  },

  setAddModalOpen: (open: boolean) => {
    set({ isAddModalOpen: open });
  },

  setPanelOpen: (open: boolean) => {
    set({ isPanelOpen: open });
    if (!open) {
      set({ selectedUserId: null });
    }
  },

  getUserRole: (user: HAUser) => {
    if (user.is_owner) return "owner";
    if (user.group_ids.includes(ADMIN_GROUP_ID)) return "admin";
    return "user";
  },

  getPersonForUser: (userId: string) => {
    return get().persons.find((p) => p.user_id === userId);
  },

  reset: () => {
    set(initialState);
  },
}));

// Selector hooks
export const useSelectedUser = () => {
  return useUsersStore((state) => {
    if (!state.selectedUserId) return null;
    return state.users.find((u) => u.id === state.selectedUserId) || null;
  });
};

export const useUserById = (userId: string) => {
  return useUsersStore((state) => state.users.find((u) => u.id === userId));
};
