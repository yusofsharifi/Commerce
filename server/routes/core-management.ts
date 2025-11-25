import { RequestHandler } from "express";
import prisma from "../prisma";

// ================================
// User Management
// ================================

export const listUsers: RequestHandler = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        department: true,
        position: true,
        isActive: true,
        mfaEnabled: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

export const getUser: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        permissions: true,
        notifications: true,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
};

export const createUser: RequestHandler = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      fullName,
      phone,
      role,
      department,
      position,
    } = req.body;

    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password,
        fullName,
        phone,
        role: role || "user",
        department,
        position,
      },
    });

    res.status(201).json(user);
  } catch (error) {
    if ((error as any).code === "P2002") {
      return res.status(409).json({ error: "Username or email already exists" });
    }
    res.status(500).json({ error: "Failed to create user" });
  }
};

export const updateUser: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, fullName, phone, role, department, position, isActive } =
      req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        email,
        fullName,
        phone,
        role,
        department,
        position,
        isActive,
      },
    });

    res.json(user);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(500).json({ error: "Failed to update user" });
  }
};

export const deleteUser: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({ where: { id } });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(500).json({ error: "Failed to delete user" });
  }
};

// ================================
// Role Management
// ================================

export const listRoles: RequestHandler = async (req, res) => {
  try {
    const roles = await prisma.role.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch roles" });
  }
};

export const createRole: RequestHandler = async (req, res) => {
  try {
    const { name, description, permissions } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Role name is required" });
    }

    const role = await prisma.role.create({
      data: {
        name,
        description,
        permissions: permissions ? JSON.stringify(permissions) : null,
      },
    });

    res.status(201).json(role);
  } catch (error) {
    if ((error as any).code === "P2002") {
      return res.status(409).json({ error: "Role already exists" });
    }
    res.status(500).json({ error: "Failed to create role" });
  }
};

export const updateRole: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, permissions, isActive } = req.body;

    const role = await prisma.role.update({
      where: { id },
      data: {
        name,
        description,
        isActive,
        permissions: permissions ? JSON.stringify(permissions) : undefined,
      },
    });

    res.json(role);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Role not found" });
    }
    res.status(500).json({ error: "Failed to update role" });
  }
};

export const deleteRole: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.role.delete({ where: { id } });
    res.json({ message: "Role deleted successfully" });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Role not found" });
    }
    res.status(500).json({ error: "Failed to delete role" });
  }
};

// ================================
// Department Management
// ================================

export const listDepartments: RequestHandler = async (req, res) => {
  try {
    const departments = await prisma.department.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch departments" });
  }
};

export const createDepartment: RequestHandler = async (req, res) => {
  try {
    const { name, code, description, manager, parent } = req.body;

    if (!name || !code) {
      return res.status(400).json({ error: "Name and code are required" });
    }

    const department = await prisma.department.create({
      data: {
        name,
        code,
        description,
        manager,
        parent,
      },
    });

    res.status(201).json(department);
  } catch (error) {
    if ((error as any).code === "P2002") {
      return res.status(409).json({ error: "Department already exists" });
    }
    res.status(500).json({ error: "Failed to create department" });
  }
};

export const updateDepartment: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, manager, parent } = req.body;

    const department = await prisma.department.update({
      where: { id },
      data: {
        name,
        code,
        description,
        manager,
        parent,
      },
    });

    res.json(department);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Department not found" });
    }
    res.status(500).json({ error: "Failed to update department" });
  }
};

export const deleteDepartment: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.department.delete({ where: { id } });
    res.json({ message: "Department deleted successfully" });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Department not found" });
    }
    res.status(500).json({ error: "Failed to delete department" });
  }
};

// ================================
// Workflow Management
// ================================

export const listWorkflows: RequestHandler = async (req, res) => {
  try {
    const workflows = await prisma.workflowProcess.findMany({
      include: { steps: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(workflows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch workflows" });
  }
};

export const createWorkflow: RequestHandler = async (req, res) => {
  try {
    const { name, description, steps } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Workflow name is required" });
    }

    const workflow = await prisma.workflowProcess.create({
      data: {
        name,
        description,
        steps: {
          create: (steps || []).map((step: any, index: number) => ({
            stepNumber: index + 1,
            name: step.name,
            description: step.description,
            approvers: step.approvers ? JSON.stringify(step.approvers) : null,
            conditions: step.conditions ? JSON.stringify(step.conditions) : null,
          })),
        },
      },
      include: { steps: true },
    });

    res.status(201).json(workflow);
  } catch (error) {
    res.status(500).json({ error: "Failed to create workflow" });
  }
};

export const updateWorkflow: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, status } = req.body;

    const workflow = await prisma.workflowProcess.update({
      where: { id },
      data: {
        name,
        description,
        status,
      },
      include: { steps: true },
    });

    res.json(workflow);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Workflow not found" });
    }
    res.status(500).json({ error: "Failed to update workflow" });
  }
};

export const deleteWorkflow: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.workflowProcess.delete({ where: { id } });
    res.json({ message: "Workflow deleted successfully" });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Workflow not found" });
    }
    res.status(500).json({ error: "Failed to delete workflow" });
  }
};

// ================================
// Activity Logs
// ================================

export const listActivityLogs: RequestHandler = async (req, res) => {
  try {
    const logs = await prisma.activityLog.findMany({
      include: { user: { select: { fullName: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch activity logs" });
  }
};
