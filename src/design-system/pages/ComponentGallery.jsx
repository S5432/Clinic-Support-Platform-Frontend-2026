import { useState } from "react";
import {
  CalendarDays,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import PageHeader from "../../components/ui/PageHeader.jsx";
import ThemeToggle from "../../components/layout/ThemeToggle.jsx";
import GlassSurface from "../components/GlassSurface.jsx";
import DsButton from "../components/Button.jsx";
import IconButton from "../components/IconButton.jsx";
import Input from "../components/Input.jsx";
import Select from "../components/Select.jsx";
import DatePicker from "../components/DatePicker.jsx";
import Checkbox from "../components/Checkbox.jsx";
import Switch from "../components/Switch.jsx";
import Tabs from "../components/Tabs.jsx";
import Dialog from "../components/Dialog.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Drawer from "../components/Drawer.jsx";
import DataTable from "../components/DataTable.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import StatCard from "../components/StatCard.jsx";
import DayLine from "../components/DayLine.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorState from "../components/ErrorState.jsx";
import DsSkeleton from "../components/Skeleton.jsx";
import LanguageSwitcher from "../components/LanguageSwitcher.jsx";
import Tooltip from "../components/Tooltip.jsx";

export default function ComponentGallery() {
  const [dialog, setDialog] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [tab, setTab] = useState("buttons");
  return (
    <div className="component-gallery">
      <PageHeader
        title="Design system gallery"
        description="Internal Phase 1 review space. Examples use synthetic demonstration content only."
        actions={
          <>
            <LanguageSwitcher />
            <ThemeToggle />
          </>
        }
      />
      <div className="gallery-grid">
        <GlassSurface>
          <h2>Brand and controls</h2>
          <div className="gallery-row">
            <DsButton>Book appointment</DsButton>
            <DsButton variant="secondary">View details</DsButton>
            <DsButton variant="ghost">Learn more</DsButton>
            <DsButton variant="danger">Cancel visit</DsButton>
            <Tooltip content="Search patient records">
              <IconButton icon={Search} label="Search" />
            </Tooltip>
          </div>
          <div className="gallery-row">
            <Input
              label="Search patients"
              placeholder="Name or patient number"
            />
            <Select
              label="Department"
              id="department"
              placeholder="Choose department"
              options={["General medicine", "Cardiology", "Dermatology"]}
            />
            <DatePicker label="Appointment date" />
            <Checkbox label="Send reminder" defaultChecked />
            <Switch
              label="Enable notifications"
              checked={enabled}
              onChange={setEnabled}
            />
          </div>
        </GlassSurface>
        <GlassSurface>
          <h2>Data and statuses</h2>
          <div className="gallery-row">
            <StatusBadge status="held" />
            <StatusBadge status="pending_approval" />
            <StatusBadge status="confirmed" />
            <StatusBadge status="checked_in" />
            <StatusBadge status="completed" />
            <StatusBadge status="no_show" />
          </div>
          <div className="gallery-stats">
            <StatCard
              label="Appointments"
              value="—"
              detail="Connected in Phase 3"
              icon={CalendarDays}
            />
            <StatCard
              label="Care team"
              value="—"
              detail="Connected in Phase 5"
              icon={Users}
            />
            <StatCard
              label="Clinic status"
              value="Ready"
              detail="Foundation complete"
              icon={ShieldCheck}
            />
          </div>
          <DataTable
            columns={[
              { key: "name", header: "Name" },
              { key: "role", header: "Role" },
              {
                key: "status",
                header: "Status",
                render: (row) => <StatusBadge status={row.status} />,
              },
              { key: "visits", header: "Visits", numeric: true },
            ]}
            rows={[
              {
                id: 1,
                name: "Demo patient",
                role: "Patient",
                status: "confirmed",
                visits: 2,
              },
              {
                id: 2,
                name: "Demo clinician",
                role: "Doctor",
                status: "checked_in",
                visits: 4,
              },
            ]}
          />
        </GlassSurface>
        <GlassSurface>
          <h2>Day Line</h2>
          <DayLine
            title="Illustrative clinic day"
            appointments={[
              { id: "a", minutes: 570, label: "Example visit" },
              { id: "b", minutes: 690, label: "Example visit" },
              { id: "c", minutes: 810, label: "Example visit" },
            ]}
          />
        </GlassSurface>
        <GlassSurface>
          <h2>States</h2>
          <div className="gallery-row">
            <EmptyState
              icon={Stethoscope}
              title="No appointments yet"
              description="New appointments will appear here."
            />
            <ErrorState
              title="Unable to load data"
              description="This is a component preview."
              onRetry={() => {}}
            />
            <div className="gallery-skeletons">
              <DsSkeleton height={20} />
              <DsSkeleton width="70%" />
              <DsSkeleton width="45%" />
            </div>
          </div>
        </GlassSurface>
        <GlassSurface>
          <h2>Tabs and overlays</h2>
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              {
                value: "buttons",
                label: "Buttons",
                content: <p>Primary actions should be clear and concise.</p>,
              },
              {
                value: "accessibility",
                label: "Accessibility",
                content: (
                  <p>
                    All controls are keyboard accessible with visible focus.
                  </p>
                ),
              },
            ]}
          />
          <div className="gallery-row">
            <DsButton variant="secondary" onClick={() => setDialog(true)}>
              Open dialog
            </DsButton>
            <DsButton variant="secondary" onClick={() => setConfirm(true)}>
              Confirm dialog
            </DsButton>
            <DsButton variant="secondary" onClick={() => setDrawer(true)}>
              Open drawer
            </DsButton>
            <DsButton variant="secondary" disabled>
              Disabled
            </DsButton>
          </div>
        </GlassSurface>
      </div>
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="Dialog example"
        description="Dialogs keep keyboard focus inside while open."
      >
        <p>Use Escape to close this dialog.</p>
      </Dialog>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => setConfirm(false)}
        title="Confirm example"
        description="This is a non-destructive gallery example."
      />
      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Drawer example"
        description="Responsive side panel example."
      >
        <p>Drawer content is placed inside the accessible dialog primitive.</p>
      </Drawer>
    </div>
  );
}
