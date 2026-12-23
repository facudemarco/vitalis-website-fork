import {expect, test, type Page} from "@playwright/test";

const ticket = {
  id: "ticket-example", subject: "Consulta de estudios", body: "Necesitamos ayuda.",
  user_role: "company", user_id: "owner", company_name: "Empresa Ejemplo SA",
  status: "pending", created_at: "2026-11-19 12:00:00",
};

async function mockVitalis(page: Page, role = "secretary") {
  const notices = [
    {id: "notice-a", patient_id: "patient-a", employee_name: "Ana Pérez", company_name: "Empresa Ejemplo SA", created_at: "2026-11-19T12:00:00Z", read: false},
    {id: "notice-b", patient_id: "patient-b", employee_name: "Juan García", company_name: "Otra Empresa", created_at: "2026-11-19T12:00:00Z", read: false},
  ];
  let notificationReads = 0;

  await page.route("http://127.0.0.1:8000/**", async (route) => {
    const {pathname} = new URL(route.request().url());
    const method = route.request().method();
    const headers = {
      "access-control-allow-origin": "http://127.0.0.1:3107",
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": "content-type",
      "access-control-allow-methods": "GET,PATCH,OPTIONS",
    };
    if (method === "OPTIONS") return route.fulfill({status: 204, headers});
    let json: unknown = {};
    if (pathname === "/verify-token") json = {valid: true};
    else if (pathname === "/me") json = {
      user: {id: "test-user", first_name: "Test", last_name: "Vitalis", role, is_active: true},
      profile: {},
    };
    else if (pathname === "/notifications" && method === "GET") {
      notificationReads++;
      json = {notifications: notices, unread_count: notices.filter((notice) => !notice.read).length};
    } else if (pathname === "/notifications/read-all" && method === "PATCH") {
      notices.forEach((notice) => { notice.read = true; });
    } else if (pathname.startsWith("/notifications/") && method === "PATCH") {
      const notice = notices.find((item) => pathname === `/notifications/${item.id}/read`);
      if (notice) notice.read = true;
    } else if (pathname === "/support/tickets") json = {tickets: [ticket], total: 1};
    else if (pathname === "/support/tickets/ticket-example") json = ticket;
    else if (pathname === "/patients/patient-a") json = {id: "patient-a", first_name: "Ana", last_name: "Pérez", role: "patient", company_id: "company-a"};
    else if (pathname.startsWith("/studies/patient/")) json = {studies: []};
    await route.fulfill({status: 200, headers, json});
  });
  return {notificationsRequested: () => notificationReads};
}

test("secretary sees employer, follows notification to employee, and can mark all read", async ({page}) => {
  const mock = await mockVitalis(page);
  await page.goto("/system/soporte");
  await expect(page.getByText("Enviado por: Empresa Ejemplo SA", {exact: false})).toBeVisible();
  await page.getByRole("link", {name: "Ver", exact: true}).click();
  await expect(page).toHaveURL(/\/system\/soporte\/ticket-example$/, {timeout: 30_000});
  await expect(page.getByRole("heading", {name: "Solicitud pendiente"})).toBeVisible();
  await expect(page.getByText("Enviado por: Empresa Ejemplo SA", {exact: false})).toBeVisible();

  await page.getByRole("button", {name: "Notificaciones (2 sin leer)"}).click();
  const inbox = page.getByRole("region", {name: "Bandeja de notificaciones"});
  await expect(inbox).toBeVisible();
  await expect(inbox.getByText("Empresa Ejemplo SA incorporó a Ana Pérez.")).toBeVisible();
  // Dropdown remains within the visible viewport on mobile and desktop.
  const rect = await inbox.boundingBox();
  const viewport = page.viewportSize();
  expect(rect!.x).toBeGreaterThanOrEqual(0);
  expect(rect!.x + rect!.width).toBeLessThanOrEqual(viewport!.width);

  await page.getByRole("button", {name: /Empresa Ejemplo SA incorporó a Ana Pérez/}).click();
  await expect(page).toHaveURL(/\/system\/clientes\/patient-a$/, {timeout: 30_000});
  await expect(page.getByRole("heading", {name: "Historial de estudios"})).toBeVisible();
  await expect(page.getByText("No hay estudios", {exact: true})).toBeVisible();
  await expect(page.getByRole("button", {name: "Notificaciones (1 sin leer)"})).toBeVisible();
  await page.getByRole("button", {name: "Notificaciones (1 sin leer)"}).click();
  await page.getByRole("button", {name: "Marcar todas como leídas"}).click();
  await expect(page.getByRole("button", {name: "Notificaciones (0 sin leer)"})).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", {name: "Notificaciones (0 sin leer)"})).toBeVisible();
  expect(mock.notificationsRequested()).toBeGreaterThan(1);
});

test("administrator sees ticket sender without a secretary notification bell", async ({page}) => {
  const mock = await mockVitalis(page, "admin");
  await page.goto("/system/soporte");
  await expect(page.getByText("Enviado por: Empresa Ejemplo SA", {exact: false})).toBeVisible();
  await expect(page.getByRole("button", {name: /^Notificaciones/})).toHaveCount(0);
  expect(mock.notificationsRequested()).toBe(0);
});
