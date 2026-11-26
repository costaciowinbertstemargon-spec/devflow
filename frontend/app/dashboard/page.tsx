"use client";

import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useOrganization } from "@/components/OrganizationProvider";
import {
    getProjects,
    getMyTasks,
    getOrganizationActivities,
    getTasks,
    type Project,
    type Task,
    type OrganizationActivity,
} from "@/lib/api";
import { getToken } from "@/lib/auth";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
    const router = useRouter();

    const {
        activeOrganization,
        loading: organizationLoading,
    } = useOrganization();

    const [projects, setProjects] = useState<Project[]>([]);
    const [myTasks, setMyTasks] = useState<Task[]>([]);
    const [organizationTasks, setOrganizationTasks] = useState<Task[]>([]);
    const [activities, setActivities] = useState<OrganizationActivity[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadDashboard() {
            if (organizationLoading) return;

            if (!activeOrganization) {
                setProjects([]);
                setMyTasks([]);
                setOrganizationTasks([]);
                setActivities([]);
                setError("");
                setLoading(false);
                return;
            }

            const token = getToken();

            if (!token) {
                setError("Authentication required.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");

            try {
                const [
                    projectResult,
                    myTaskResult,
                    activityResult,
                ] = await Promise.all([
                    getProjects(activeOrganization.id, token),
                    getMyTasks(token),
                    getOrganizationActivities(
                        activeOrganization.id,
                        token
                    ),
                ]);

                const taskResults = await Promise.all(
                    projectResult.map((project) =>
                        getTasks(project.id, token)
                    )
                );

                const allOrganizationTasks = taskResults
                    .flat()
                    .filter((task) => !task.archivedAt);

                const projectIds = new Set(
                    projectResult.map((project) => project.id)
                );

                if (cancelled) return;

                setProjects(projectResult);

                setOrganizationTasks(allOrganizationTasks);

                setMyTasks(
                    myTaskResult.filter(
                        (task) =>
                            projectIds.has(task.projectId) &&
                            !task.archivedAt
                    )
                );

                setActivities(activityResult);
            } catch (err) {
                if (cancelled) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load dashboard data."
                );
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadDashboard();

        return () => {
            cancelled = true;
        };
    }, [activeOrganization, organizationLoading]);

    const inProgressCount = useMemo(
        () =>
            organizationTasks.filter(
                (task) => task.status === "IN_PROGRESS"
            ).length,
        [organizationTasks]
    );

    const completedCount = useMemo(
        () =>
            organizationTasks.filter(
                (task) => task.status === "DONE"
            ).length,
        [organizationTasks]
    );

    const tasksNeedingAttention = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return myTasks.filter((task) => {
            if (task.priority === "URGENT") {
                return true;
            }

            if (!task.dueDate) {
                return false;
            }

            const dueDate = new Date(task.dueDate);
            dueDate.setHours(0, 0, 0, 0);

            return dueDate.getTime() === today.getTime();
        }).length;
    }, [myTasks]);

    const recentTasks = useMemo(() => {
        return myTasks.slice(0, 6);
    }, [myTasks]);

    const recentActivities = useMemo(() => {
        return [...activities]
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            )
            .slice(0, 10);
    }, [activities]);

    return (
        <ProtectedRoute>
            <AppShell>
                <div className="mx-auto max-w-7xl">
                    <div className="mb-8 flex items-start justify-between gap-4">
                        <div>
                            <p className="mb-2 text-sm font-medium text-[var(--primary)]">
                                Welcome back
                            </p>

                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                What needs your attention?
                            </h1>

                            <p className="mt-2 text-sm text-[var(--text-secondary)] sm:text-base">
                                Stay on top of your projects, tasks, and team activity.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => router.push("/projects")}
                            className="hidden rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--primary-hover)] sm:block"
                        >
                            Project
                        </button>
                    </div>

                    {/* Quick overview */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                            <p className="text-sm text-[var(--text-secondary)]">
                                Active Projects
                            </p>

                            {loading ?  "-" : projects.length}

                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                Across your workspace
                            </p>
                        </div>

                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                            <p className="text-sm text-[var(--text-secondary)]">
                                My Tasks
                            </p>

                            {loading ?  "-" : myTasks.length}

                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                {tasksNeedingAttention} need attention today
                            </p>
                        </div>

                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                            <p className="text-sm text-[var(--text-secondary)]">
                                In Progress
                            </p>

                            {loading ?  "-" : inProgressCount}

                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                Tasks being worked on
                            </p>
                        </div>

                        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                            <p className="text-sm text-[var(--text-secondary)]">
                                Completed
                            </p>

                            {loading ?  "-" : completedCount}

                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                This workspace
                            </p>
                        </div>
                    </div>

                    {/* Main dashboard */}
                    <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
                        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                                <div>
                                    <h2 className="text-base font-semibold">
                                        My Tasks
                                    </h2>

                                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                                        Tasks assigned to you
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => router.push("/my-tasks")}
                                    className="text-sm font-medium text-[var(--primary)] hover:underline"
                                >
                                    View all
                                </button>
                            </div>

                            <div className="divide-y divide-[var(--border)]">
                                {loading ? (
                                    <p className="px-5 py-6 text-sm text-[var(--text-muted)]">
                                        Loading tasks...
                                    </p>
                                ) : recentTasks.length === 0 ? (
                                    <p className="px-5 py-6 text-sm text-[var(--text-muted)]">
                                        No tasks assigned to you yet.
                                    </p>
                                ) : (
                                    recentTasks.map((task) => (
                                        <button
                                            key={task.id}
                                            type="button"
                                            onClick={() =>
                                                router.push(
                                                    `/projects/${task.projectId}/tasks/${task.id}`
                                                )
                                            }
                                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--surface-subtle)]"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium">
                                                    {task.title}
                                                </p>

                                                <p className="mt-1 text-xs text-[var(--text-muted)]">
                                                    {projects.find(
                                                        (project) => project.id === task.projectId
                                                    )?.name ?? "Unknown project"}
                                                </p>
                                            </div>

                                            <span className="shrink-0 rounded-md bg-[var(--surface-subtle)] px-2 py-1 text-xs font-medium">
                                                {task.priority}
                                            </span>
                                        </button>
                                    ))
                                )}
                            </div>
                        </section>

                        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                            <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                                <div>
                                    <h2 className="text-base font-semibold">
                                        Recent Activity
                                    </h2>

                                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                                        Latest workspace updates
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => router.push("/activity")}
                                    className="text-sm font-medium text-[var(--primary)] hover:underline"
                                >
                                    View all
                                </button>
                            </div>

                                <div className="max-h-[420px] overflow-y-auto overscroll-contain divide-y divide-[var(--border)]">                                {loading ? (
                                    <p className="px-5 py-6 text-sm text-[var(--text-muted)]">
                                        Loading activity...
                                    </p>
                                ) : recentActivities.length === 0 ? (
                                    <p className="px-5 py-6 text-sm text-[var(--text-muted)]">
                                        No recent activity yet.
                                    </p>
                                ) : (
                                    recentActivities.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="px-5 py-4"
                                        >
                                            <p className="text-sm">
                                                <span className="font-semibold">
                                                    {activity.user.name}
                                                </span>{" "}
                                                {activity.action
                                                    .toLowerCase()
                                                    .replaceAll("_", " ")}
                                            </p>

                                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                                {activity.task.title} · {activity.task.project.name}
                                            </p>

                                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                                                {new Date(activity.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </AppShell>
        </ProtectedRoute>
    );
}