import type { ReactNode } from "react";

import DashboardNavbar from "@/components/ui/DashboardNavbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type RecordBrowserLayoutProps = {
  title: ReactNode;
  description: string;
  listTitle: string;
  listDescription: string;
  list: ReactNode;
  listAction?: ReactNode;
  listCardClassName?: string;
  headerAction?: ReactNode;
  children: ReactNode;
};

function RecordBrowserLayout({
  title,
  description,
  listTitle,
  listDescription,
  list,
  listAction,
  listCardClassName,
  headerAction,
  children,
}: RecordBrowserLayoutProps) {
  return (
    <main className="min-h-svh bg-muted/40 px-4 py-8 text-left sm:px-6 lg:px-8">
      <DashboardNavbar />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="m-0 text-3xl font-semibold tracking-tight !text-aqua">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </header>
        {headerAction && (
          <div className="flex justify-start">
            {headerAction}
          </div>
        )}

        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,2fr)]">
          <Card className={`min-w-0 ${listCardClassName ?? ""}`}>
            <CardHeader className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3">
              <div className="min-w-0 space-y-1">
                <CardTitle>{listTitle}</CardTitle>
                <CardDescription>{listDescription}</CardDescription>
              </div>
              {listAction && <div className="shrink-0">{listAction}</div>}
            </CardHeader>
            <CardContent className="min-w-0">{list}</CardContent>
          </Card>
          <section aria-label={`${title} details`} className="min-w-0 space-y-6">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

export default RecordBrowserLayout;
