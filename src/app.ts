import express, { Request, Response } from "express";
import session from "express-session";
import path from "path";
import {
  createPackage,
  deletePackage,
  getPackageById,
  getPackages,
  initializeDatabase,
  updatePackage,
} from "./db";
import { bubbleSortByAmount } from "./bubbleSort";

declare module "express-session" {
  interface SessionData {
    user?: { username: string };
    errorMessage?: string;
    successMessage?: string;
  }
}

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.set("view engine", "ejs");
app.set("views", path.join(process.cwd(), "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));
app.use(
  session({
    secret: "mini-project-secret",
    resave: false,
    saveUninitialized: false,
  }),
);

app.use((req, res, next) => {
  res.locals.user = req.session.user;
  res.locals.errorMessage = req.session.errorMessage;
  res.locals.successMessage = req.session.successMessage;
  delete req.session.errorMessage;
  delete req.session.successMessage;
  next();
});

function requireAuth(
  req: Request,
  res: Response,
  next: express.NextFunction,
): void {
  if (!req.session.user) {
    req.session.errorMessage = "Please log in before using the system.";
    res.redirect("/login");
    return;
  }

  next();
}

function normalizeDateTime(value: string): string {
  return new Date(value).toISOString();
}

app.get("/", (_req, res) => {
  res.redirect("/packages");
});

app.get("/login", (req, res) => {
  if (req.session.user) {
    res.redirect("/packages");
    return;
  }

  res.render("login");
});

app.post("/login", (req, res) => {
  const { username, password } = req.body as {
    username?: string;
    password?: string;
  };

  if (username === "admin" && password === "admin") {
    req.session.user = { username };
    req.session.successMessage = "Logged in successfully.";
    res.redirect("/packages");
    return;
  }

  req.session.errorMessage = "Invalid username or password.";
  res.redirect("/login");
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

app.get("/packages", requireAuth, async (req, res) => {
  const packageName =
    typeof req.query.packageName === "string" ? req.query.packageName : "";
  const amountText =
    typeof req.query.amount === "string" ? req.query.amount : "";
  const createDate =
    typeof req.query.createDate === "string" ? req.query.createDate : "";
  const sort =
    req.query.sort === "asc" || req.query.sort === "desc" ? req.query.sort : "";

  const packages = await getPackages({
    packageName: packageName || undefined,
    amount: amountText ? Number(amountText) : undefined,
    createDate: createDate || undefined,
  });

  const records = sort ? bubbleSortByAmount(packages, sort) : packages;

  res.render("packages/index", {
    filters: { packageName, amount: amountText, createDate, sort },
    packages: records,
  });
});

app.get("/packages/new", requireAuth, (_req, res) => {
  res.render("packages/form", {
    formTitle: "Create Package",
    action: "/packages",
    submitLabel: "Create",
    packageRecord: null,
  });
});

app.post("/packages", requireAuth, async (req, res) => {
  const { package_name, amount, create_date } = req.body as {
    package_name?: string;
    amount?: string;
    create_date?: string;
  };

  if (!package_name || !amount || !create_date) {
    req.session.errorMessage = "All fields are required.";
    res.redirect("/packages/new");
    return;
  }

  await createPackage({
    package_name,
    amount: Number(amount),
    create_date: normalizeDateTime(create_date),
  });

  req.session.successMessage = "Package created successfully.";
  res.redirect("/packages");
});

app.get("/packages/:id/edit", requireAuth, async (req, res) => {
  const packageId = Number(req.params.id);
  const packageRecord = await getPackageById(packageId);

  if (!packageRecord) {
    req.session.errorMessage = "Package not found.";
    res.redirect("/packages");
    return;
  }

  res.render("packages/form", {
    formTitle: "Edit Package",
    action: `/packages/${packageId}/update`,
    submitLabel: "Update",
    packageRecord,
  });
});

app.post("/packages/:id/update", requireAuth, async (req, res) => {
  const packageId = Number(req.params.id);
  const { package_name, amount, create_date } = req.body as {
    package_name?: string;
    amount?: string;
    create_date?: string;
  };

  if (!package_name || !amount || !create_date) {
    req.session.errorMessage = "All fields are required.";
    res.redirect(`/packages/${packageId}/edit`);
    return;
  }

  await updatePackage(packageId, {
    package_name,
    amount: Number(amount),
    create_date: normalizeDateTime(create_date),
  });

  req.session.successMessage = "Package updated successfully.";
  res.redirect("/packages");
});

app.post("/packages/:id/delete", requireAuth, async (req, res) => {
  const packageId = Number(req.params.id);
  await deletePackage(packageId);
  req.session.successMessage = "Package deleted successfully.";
  res.redirect("/packages");
});

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  })
  .catch((error: unknown) => {
    console.error("Failed to initialize database:", error);
    process.exit(1);
  });
