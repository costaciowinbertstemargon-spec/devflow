export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

interface ApiResponse<T> {
    status: string;
    message?: string;
    [key: string]: unknown;
}

{/* Get Project */}

export interface Project {
    id: string;
    name: string;
    description: string | null;
    organizationId: string;
    createdAt: string;
    updatedAt: string;
}

interface ProjectsResponse extends ApiResponse<Project[]> {
    projects: Project[];
}

export async function getProjects(
    organizationId: string,
    token: string
): Promise<Project[]> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/projects`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            cache: "no-store",
        }
    );

    const data = 
        (await response.json()) as ProjectsResponse;
    
    if (!response.ok) {
        throw new Error(
            data.message || "Failed to retrieve projects"
        );
    }

    return data.projects;
}

export async function getProject(
    projectId: string,
    token: string
): Promise<Project> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
            project?: Project;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load project"
        );
    }

    if (!data.project) {
        throw new Error("Project data was not returned.");
    }

    return data.project;
}

export async function updateProject(
    projectId: string,
    token: string,
    name: string,
    description?: string
): Promise<Project> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name,
                description,
            }),
            cache: "no-store",
        }
    );

    const data = (await response.json()) as {
        status?: string;
        message?: string;
        project?: Project;
    };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to update project"
        );
    }

    if (!data.project) {
        throw new Error(
            "Project data was not returned."
        );
    }

    return data.project;
}

{/* Login and Update Profile */}

export interface User {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    updatedAt?: string;
}

export interface LoginResponse {
    status: string;
    message?: string;
    token: string;
    user: User;
}

export async function login(
    email: string,
    password: string    
): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email,
            password,
        }),
        cache: "no-store",
    });

    const data = (await response.json()) as LoginResponse;

    if (!response.ok) {
        throw new Error(
            data.message || "Login failed"
        );
    }

    return data;
}

export interface UpdateProfileInput {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
}

interface UpdateProfileResponse extends ApiResponse<User> {
    user: User;
}

export async function updateProfile(
    input: UpdateProfileInput,
    token: string
): Promise<User> {
    const response = await fetch(`${API_URL}/auth/me`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
        cache: "no-store",
    });

    const data =
        (await response.json()) as UpdateProfileResponse;

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to update profile"
        );
    }

    return data.user;
}

{/* Get Me */}

export interface CurrentUser {
    id: string;
    name: string;
    email: string;
    createdAt: string;
}

export interface MeResponse {
    status: string;
    message?: string;
    user: CurrentUser;
}

export async function getMe(
    token: string
): Promise<CurrentUser> {
    const response = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    const data = (await response.json()) as MeResponse;

    if (!response.ok) {
        const error = new Error(
            data.message || "Failed to retrieve current user"
        );

        (error as Error & { status?: number }).status =
            response.status;

        throw error;
    }

    return data.user;
}

{/* Organization */}

export interface Organization {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface OrganizationsResponse {
    status: string;
    message?: string;
    organizations: Organization[];
}

export async function getOrganizations(
    token: string
): Promise<Organization[]> {
    const response = await fetch(
        `${API_URL}/organizations`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as OrganizationsResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to retrieve organizations"
        );
    }

    return data.organizations;
}

/* Creating Organization */

export interface CreateOrganizationResponse {
    status: string;
    message?: string;
    organization: Organization;
}

export async function createOrganization(
    token: string,
    name: string,
    description?: string
): Promise<Organization> {
    const response = await fetch(
        `${API_URL}/organizations`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name,
                ...(description?.trim()
                    ? {
                          description: description.trim(),
                      }
                    : {}),
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as CreateOrganizationResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to create organization"
        );
    }

    if (!data.organization) {
        throw new Error(
            "Organization data was not returned."
        );
    }

    return data.organization;
}

{/* Creating Projects */}

export interface CreateProjectResponse {
    status: string;
    message?: string;
    project: Project;
}

export async function createProject(
    organizationId: string,
    token: string,
    name: string,
    description?: string
): Promise<Project> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/projects`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name,
                ...(description?.trim()
                    ? {
                          description: description.trim(),
                      }
                    : {}),
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as CreateProjectResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to create project"
        );
    }

    return data.project;
}

{/* Getting Tasks and Get My Tasks */}

export interface TasksResponse {
    status: string;
    tasks: Task[];
}

export interface Task {
    id: string;
    title: string;
    description: string | null;
    projectId: string;
    assigneeId: string | null;
    status: string;
    priority: string;
    dueDate: string | null;
    createdAt: string;
    updatedAt: string;
    assignee?: {
        id: string;
        name: string;
        email: string;
    } | null;
    project?: {
        id: string;
        name: string;
        organizationId: string;
    } | null;
    archivedAt: string | null;
}

export async function getTasks(
    projectId: string,
    token: string
): Promise<Task[]> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}/tasks`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as TasksResponse & {
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load tasks"
        );
    }

    return data.tasks;
}

export async function getMyTasks(
    token: string
): Promise<Task[]> {
    const response = await fetch(
        `${API_URL}/tasks/my`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
            tasks?: Task[];
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load your tasks"
        );
    }

    return data.tasks ?? [];
}

export async function archiveTask(
    taskId: string,
    token: string
): Promise<Task> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/archive`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
            task?: Task;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to archive task"
        );
    }

    if (!data.task) {
        throw new Error(
            "Archived task data was not returned."
        );
    }

    return data.task;
}

export async function getArchivedTasks(
    projectId: string,
    token: string
): Promise<Task[]> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}/tasks/archived`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data = (await response.json()) as TasksResponse & {
        message?: string;
    };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load archived tasks"
        );
    }

    return data.tasks;
}

export async function restoreTask(
    taskId: string,
    token: string
): Promise<Task> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/restore`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            cache: "no-store",
        }
    );

    const data = (await response.json()) as {
        status?: string;
        message?: string;
        task?: Task;
    };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to restore task"
        );
    }

    if (!data.task) {
        throw new Error(
            "Task data was not returned."
        );
    }

    return data.task;
}

{/* Create Update Tasks */}

export interface CreateTaskResponse {
    status: string;
    message?: string;
    task: Task;
}

export interface UpdateTaskResponse {
    status: string;
    message?: string;
    task: Task;
}

export async function createTask(
    projectId: string,
    token: string,
    title: string,
    description?: string,
    priority?: string,
    dueDate?: string,
    assigneeId?: string
): Promise<Task> {
    const response = await fetch(
        `${API_URL}/projects/${projectId}/tasks`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title,
                ...(description?.trim()
                    ? {
                          description: description.trim(),
                      }
                    : {}),
                ...(priority
                    ? {
                          priority,
                      }
                    : {}),
                ...(dueDate
                    ? {
                          dueDate,
                      }
                    : {}),
                ...(assigneeId
                    ? {
                          assigneeId,
                      }
                    : {}),
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as CreateTaskResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to create task"
        );
    }

    return data.task;
}

export async function updateTask(
    taskId: string,
    token: string,
    values: {
        title?: string;
        description?: string | null;
        status?: string;
        priority?: string;
        dueDate?: string | null;
        assigneeId?: string | null;
    }
): Promise<Task> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(values),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as UpdateTaskResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to update task"
        );
    }

    return data.task;
}

{/* Single Task Calling */}

export async function getTask(
    taskId: string,
    token: string
): Promise<Task> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
            task?: Task;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load task"
        );
    }

    if (!data.task) {
        throw new Error(
            "Task data was not returned."
        );
    }

    return data.task;
}

export interface TaskMember {
    id: string;
    taskId: string;
    userId: string;
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
}

export async function getTaskMembers(
    taskId: string,
    token: string
): Promise<TaskMember[]> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/members`,
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to load task members"
        );
    }

    return data.members;
}

export async function addTaskMember(
    taskId: string,
    userId: string,
    token: string
): Promise<TaskMember> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/members`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                userId,
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Failed to add task member"
        );
    }

    return data.member;
}

export async function removeTaskMember(
    taskId: string,
    userId: string,
    token: string
): Promise<void> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/members/${userId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to remove task member"
        );
    }
}

{/* Add and Get Comment */}

export interface CommentUser {
    id: string;
    name: string;
    email: string;
}

export interface TaskComment {
    id: string;
    content: string;
    taskId: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
    user: CommentUser;
}

export interface CommentsResponse {
    status: string;
    comments: TaskComment[];
}

export interface CreateCommentResponse {
    status: string;
    message?: string;
    comment: TaskComment;
}

export async function getTaskComments(
    taskId: string,
    token: string
): Promise<TaskComment[]> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/comments`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as CommentsResponse & {
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load comments"
        );
    }

    return data.comments;
}

export async function createComment(
    taskId: string,
    token: string,
    content: string
): Promise<TaskComment> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/comments`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                content,
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as CreateCommentResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to create comment"
        );
    }

    return data.comment;
}

{/* Get Activities */}

export interface ActivityUser {
    id: string;
    name: string;
    email: string;
}

export interface TaskActivity {
    id: string;
    taskId: string;
    userId: string;
    action: string;
    metadata: Record<string, unknown> | null;
    createdAt: string;
    user: ActivityUser;
}

export interface ActivitiesResponse {
    status: string;
    activities: TaskActivity[];
}

export async function getTaskActivities(
    taskId: string,
    token: string
): Promise<TaskActivity[]> {
    const response = await fetch(
        `${API_URL}/tasks/${taskId}/activities`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as ActivitiesResponse & {
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load activities"
        );
    }

    return data.activities;
}

{/* Organization Activities */}

export interface OrganizationActivity {
    id: string;
    taskId: string;
    userId: string;
    action: string;
    metadata: Record<string, unknown> | null;
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
    task: {
        id: string;
        title: string;
        project: {
            id: string;
            name: string;
        };
    };
}

export interface OrganizationActivitiesResponse {
    status: string;
    activities: OrganizationActivity[];
}

export async function getOrganizationActivities(
    organizationId: string,
    token: string
): Promise<OrganizationActivity[]> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/activities`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as
            OrganizationActivitiesResponse & {
                message?: string;
            };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load organization activity"
        );
    }

    return data.activities;
}

{/* Add and Get Notification */}

export interface Notification {
    id: string;
    userId: string;
    type:
        | "TASK_ASSIGNED"
        | "COMMENT_ADDED"
        | "STATUS_CHANGED"
        | "MENTION";
    message: string;
    taskId: string | null;
    isRead: boolean;
    createdAt: string;
    task: {
        id: string;
        title: string;
    } | null;
}

export interface NotificationsResponse {
    status: string;
    notifications: Notification[];
}

export async function getNotifications(
    token: string
): Promise<Notification[]> {
    const response = await fetch(
        `${API_URL}/notifications`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as NotificationsResponse & {
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load notifications"
        );
    }

    return data.notifications;
}

export async function markNotificationRead(
    notificationId: string,
    token: string
): Promise<Notification> {
    const response = await fetch(
        `${API_URL}/notifications/${notificationId}/read`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
            notification?: Notification;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to mark notification as read"
        );
    }

    if (!data.notification) {
        throw new Error(
            "Notification data was not returned."
        );
    }

    return data.notification;
}

export async function markAllNotificationsRead(
    token: string
): Promise<number> {
    const response = await fetch(
        `${API_URL}/notifications/read-all`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
            updatedCount?: number;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to mark all notifications as read"
        );
    }

    return data.updatedCount ?? 0;
}

{/* Update Organization */}

export interface UpdateOrganizationInput {
    name: string;
    description?: string;
}

export async function updateOrganization(
    organizationId: string,
    token: string,
    input: UpdateOrganizationInput
): Promise<OrganizationDetails> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                name: input.name,
                description: input.description,
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as OrganizationDetailsResponse & {
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to update organization"
        );
    }

    if (!data.organization) {
        throw new Error(
            "Organization data was not returned."
        );
    }

    return data.organization;
}

{/* Get Organization */}

export interface OrganizationMember {
    id: string;
    role: "OWNER" | "ADMIN" | "MEMBER";
    userId: string;
    organizationId: string;
    createdAt: string;
    user: {
        id: string;
        name: string;
        email: string;
    };
}

export interface OrganizationDetails {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    members: OrganizationMember[];
}

export interface OrganizationDetailsResponse {
    status: string;
    organization: OrganizationDetails;
}

export interface AddMemberResponse {
    status: string;
    message?: string;
    membership: OrganizationMember;
}

export async function getOrganization(
    organizationId: string,
    token: string
): Promise<OrganizationDetails> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as OrganizationDetailsResponse & {
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to load organization"
        );
    }

    if (!data.organization) {
        throw new Error(
            "Organization data was not returned."
        );
    }

    return data.organization;
}

export async function addOrganizationMember(
    organizationId: string,
    token: string,
    email: string,
    role: "ADMIN" | "MEMBER"
): Promise<OrganizationMember> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/members`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email,
                role,
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as AddMemberResponse;

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to add member"
        );
    }

    if (!data.membership) {
        throw new Error(
            "Membership data was not returned."
        );
    }

    return data.membership;
}

export interface UpdateOrganizationMemberRoleResponse {
    status: string;
    message?: string;
    membership: OrganizationMember;
}

export async function updateOrganizationMemberRole(
    organizationId: string,
    memberId: string,
    token: string,
    role: "ADMIN" | "MEMBER"
): Promise<OrganizationMember> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/members/${memberId}`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                role,
            }),
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as
            UpdateOrganizationMemberRoleResponse & {
                message?: string;
            };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to update member role"
        );
    }

    if (!data.membership) {
        throw new Error(
            "Membership data was not returned."
        );
    }

    return data.membership;
}

export async function removeOrganizationMember(
    organizationId: string,
    memberId: string,
    token: string
): Promise<void> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/members/${memberId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to remove organization member"
        );
    }
}

export async function leaveOrganization(
    organizationId: string,
    token: string
): Promise<void> {
    const response = await fetch(
        `${API_URL}/organizations/${organizationId}/leave`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const data =
        (await response.json()) as {
            status?: string;
            message?: string;
        };

    if (!response.ok) {
        throw new Error(
            data.message ||
                "Failed to leave organization"
        );
    }
}