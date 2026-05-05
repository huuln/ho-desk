# eBot UI/UX Design System

> Tài liệu hướng dẫn thiết kế giao diện cho PMS, IoT và các module khác

**Version:** 1.0
**Last Updated:** 19/01/2026
**Framework:** Next.js 14 + Tailwind CSS + shadcn/ui

---

## Table of Contents

1. [Design Philosophy](#design-philosophy)
2. [Color System](#color-system)
3. [Typography](#typography)
4. [Spacing System](#spacing-system)
5. [Components](#components)
6. [Layout Patterns](#layout-patterns)
7. [Form Patterns](#form-patterns)
8. [Data Display](#data-display)
9. [Animations](#animations)
10. [Responsive Design](#responsive-design)
11. [Accessibility](#accessibility)
12. [Code Examples](#code-examples)

---

## Design Philosophy

### Core Principles

1. **Dark-First Design** - Giao diện tối làm mặc định, hỗ trợ light mode
2. **Editorial Typography** - Font serif cho tiêu đề, sans-serif cho UI
3. **Subtle Interactions** - Animation nhẹ nhàng, không gây phân tâm
4. **Accessibility First** - WCAG 2.1 AA compliance
5. **Mobile-First** - Thiết kế cho mobile trước, mở rộng cho desktop

### Visual Identity

```
┌─────────────────────────────────────────────────────────────┐
│  eBOT DESIGN AESTHETIC                                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🎨 Modern Dark Theme    - Deep blue-black backgrounds       │
│  ✨ Coral Red Accent     - Primary actions, highlights       │
│  🌊 Teal Secondary       - Success states, positive          │
│  📝 Editorial Typography - Professional, readable            │
│  🔲 Subtle Borders       - Low opacity, soft definition      │
│  💨 Smooth Animations    - 0.2-0.3s transitions             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Color System

### CSS Variables (Design Tokens)

```css
/* Định nghĩa trong globals.css */
:root {
  /* Canvas (Backgrounds) */
  --color-canvas: #0A0E14;           /* Primary background */
  --color-canvas-secondary: #141922;  /* Nested elements */
  --color-canvas-tertiary: #1E2633;   /* Cards, panels */

  /* Brand Accents */
  --color-accent-primary: #FF6B6B;    /* Coral red - CTA */
  --color-accent-secondary: #4ECDC4;  /* Teal - Success */
  --color-accent-tertiary: #FFE66D;   /* Yellow - Warning */

  /* Text Colors */
  --color-text-primary: #F8F9FA;      /* Main text */
  --color-text-secondary: #B8C5D0;    /* Secondary text */
  --color-text-tertiary: #7A8A99;     /* Helper text */

  /* Semantic Colors */
  --color-success: #4ECDC4;
  --color-error: #FF6B6B;
  --color-warning: #FFE66D;
  --color-info: #5B9BD5;

  /* Borders */
  --color-border: rgba(248, 249, 250, 0.08);
  --color-border-strong: rgba(248, 249, 250, 0.15);
}
```

### Color Palette Reference

| Token | Hex | Usage |
|-------|-----|-------|
| `canvas` | `#0A0E14` | Page background |
| `canvas-secondary` | `#141922` | Section backgrounds |
| `canvas-tertiary` | `#1E2633` | Cards, modals |
| `accent-primary` | `#FF6B6B` | Primary buttons, links |
| `accent-secondary` | `#4ECDC4` | Success, positive |
| `accent-tertiary` | `#FFE66D` | Warnings, cautions |
| `text-primary` | `#F8F9FA` | Body text |
| `text-secondary` | `#B8C5D0` | Secondary text |
| `text-tertiary` | `#7A8A99` | Muted text |

### Tailwind Usage

```tsx
// Backgrounds
className="bg-canvas"           // Primary background
className="bg-canvas-secondary" // Section background
className="bg-canvas-tertiary"  // Card background
className="bg-white/5"          // Subtle highlight

// Text
className="text-text-primary"   // Main text
className="text-text-secondary" // Secondary text
className="text-muted-foreground" // Muted text

// Accents
className="text-accent-primary" // Coral red text
className="bg-accent-primary"   // Coral red background

// Borders
className="border-border"       // Default border
className="border-white/10"     // Subtle border
```

### Semantic Colors

```tsx
// Success states
className="text-green-400"      // Success text
className="bg-green-500/10"     // Success background
className="border-green-500/30" // Success border

// Error states
className="text-red-400"        // Error text
className="bg-red-500/10"       // Error background
className="border-red-500/30"   // Error border

// Warning states
className="text-yellow-400"     // Warning text
className="bg-yellow-500/10"    // Warning background

// Info states
className="text-blue-400"       // Info text
className="bg-blue-500/10"      // Info background
```

---

## Typography

### Font Stack

```tsx
// Định nghĩa trong layout.tsx
const newsreader = Newsreader({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-serif',
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});
```

### Font Usage

| Type | Font | Usage |
|------|------|-------|
| Display | Newsreader (serif) | Page titles, headlines |
| UI | IBM Plex Sans | Body text, buttons, labels |
| Code | JetBrains Mono | Code blocks, technical data |

### Typography Scale

```tsx
// Display text (Headlines)
className="font-display text-display-xl" // 72px
className="font-display text-display-lg" // 60px
className="font-display text-display-md" // 48px
className="font-display text-display-sm" // 36px

// Headings
className="text-h1"  // 32px, weight 600
className="text-h2"  // 24px, weight 600
className="text-h3"  // 20px, weight 600
className="text-h4"  // 18px, weight 500

// Body text
className="text-body"  // 16px
className="text-small" // 14px
className="text-xs"    // 12px
```

### Typography Examples

```tsx
// Page title
<h1 className="font-display text-display-sm text-text-primary">
  Room Management
</h1>

// Section title
<h2 className="text-h2 text-text-primary">
  Active Bookings
</h2>

// Card title
<h3 className="text-h3 text-text-primary">
  Room 101
</h3>

// Body text
<p className="text-body text-text-secondary">
  Check-in at 14:00, Check-out at 12:00
</p>

// Helper text
<span className="text-small text-muted-foreground">
  Last updated 5 minutes ago
</span>
```

---

## Spacing System

### Scale (4px base)

| Token | Value | Tailwind |
|-------|-------|----------|
| 1 | 4px | `p-1`, `m-1`, `gap-1` |
| 2 | 8px | `p-2`, `m-2`, `gap-2` |
| 3 | 12px | `p-3`, `m-3`, `gap-3` |
| 4 | 16px | `p-4`, `m-4`, `gap-4` |
| 5 | 20px | `p-5`, `m-5`, `gap-5` |
| 6 | 24px | `p-6`, `m-6`, `gap-6` |
| 8 | 32px | `p-8`, `m-8`, `gap-8` |
| 10 | 40px | `p-10`, `m-10` |
| 12 | 48px | `p-12`, `m-12` |

### Spacing Guidelines

```tsx
// Page content padding
className="p-4 md:p-6 lg:p-8"

// Section spacing
className="space-y-6"  // Between sections
className="space-y-4"  // Within sections

// Card padding
className="p-4"  // Small cards
className="p-6"  // Standard cards

// Form spacing
className="space-y-4"  // Between form fields
className="gap-2"      // Label to input

// Button spacing
className="gap-2"  // Between icon and text
```

---

## Components

### Button

```tsx
import { Button } from "@/components/ui/button";

// Variants
<Button variant="default">Primary Action</Button>   // Coral red
<Button variant="secondary">Secondary</Button>      // Gray
<Button variant="outline">Outlined</Button>         // Border only
<Button variant="ghost">Ghost</Button>              // No background
<Button variant="destructive">Delete</Button>       // Red danger
<Button variant="link">Link Style</Button>          // Text link

// Sizes
<Button size="default">Default (36px)</Button>
<Button size="sm">Small (32px)</Button>
<Button size="lg">Large (40px)</Button>
<Button size="icon">Icon Only</Button>

// With icon
<Button>
  <Plus className="w-4 h-4 mr-2" />
  Add Room
</Button>

// Loading state
<Button disabled>
  <LoadingSpinner size="sm" className="mr-2" />
  Saving...
</Button>
```

### Card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";

<Card className="bg-canvas-tertiary border-white/10">
  <CardHeader>
    <CardTitle>Room 101</CardTitle>
    <CardDescription>Deluxe Suite - Ocean View</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="space-y-2">
      <p className="text-text-secondary">Guest: John Doe</p>
      <p className="text-text-secondary">Check-in: 2026-01-20</p>
    </div>
  </CardContent>
  <CardFooter className="flex justify-between">
    <Badge variant="success">Occupied</Badge>
    <Button variant="ghost" size="sm">View Details</Button>
  </CardFooter>
</Card>
```

### Badge

```tsx
import { Badge } from "@/components/ui/badge";

// Variants
<Badge variant="default">Default</Badge>      // Accent primary
<Badge variant="secondary">Secondary</Badge>  // Gray
<Badge variant="outline">Outline</Badge>      // Border only
<Badge variant="success">Active</Badge>       // Green
<Badge variant="warning">Pending</Badge>      // Yellow
<Badge variant="destructive">Error</Badge>    // Red

// Status badges pattern
const statusBadges = {
  active: <Badge variant="success">Active</Badge>,
  pending: <Badge variant="warning">Pending</Badge>,
  inactive: <Badge variant="secondary">Inactive</Badge>,
  error: <Badge variant="destructive">Error</Badge>,
};
```

### Input

```tsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Basic input
<div className="space-y-2">
  <Label htmlFor="roomNumber">Room Number</Label>
  <Input
    id="roomNumber"
    placeholder="Enter room number"
    className="bg-white/5 border-white/10"
  />
</div>

// With icon
<div className="relative">
  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
  <Input
    placeholder="Search rooms..."
    className="pl-9 bg-white/5 border-white/10"
  />
</div>

// Error state
<Input
  className="border-red-500 focus:ring-red-500/20"
  aria-invalid="true"
/>
<p className="text-sm text-red-400">This field is required</p>
```

### Select

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

<Select value={value} onValueChange={setValue}>
  <SelectTrigger className="bg-white/5 border-white/10">
    <Building2 className="w-4 h-4 mr-2 text-muted-foreground" />
    <SelectValue placeholder="Select room type" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="standard">Standard Room</SelectItem>
    <SelectItem value="deluxe">Deluxe Room</SelectItem>
    <SelectItem value="suite">Suite</SelectItem>
    <SelectItem value="penthouse">Penthouse</SelectItem>
  </SelectContent>
</Select>
```

### Dialog (Modal)

```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button>Add Device</Button>
  </DialogTrigger>
  <DialogContent className="sm:max-w-[500px]">
    <DialogHeader>
      <DialogTitle>Add New IoT Device</DialogTitle>
      <DialogDescription>
        Configure the new smart device for this room.
      </DialogDescription>
    </DialogHeader>

    <div className="space-y-4 py-4">
      {/* Form fields */}
    </div>

    <DialogFooter>
      <Button variant="outline" onClick={() => setOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleSubmit}>
        Add Device
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Table

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

<div className="rounded-xl border border-white/10 overflow-hidden">
  <Table>
    <TableHeader>
      <TableRow className="bg-white/5 hover:bg-white/5">
        <TableHead>Room</TableHead>
        <TableHead>Type</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Guest</TableHead>
        <TableHead className="text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {rooms.map((room) => (
        <TableRow key={room.id} className="hover:bg-white/5">
          <TableCell className="font-medium">{room.number}</TableCell>
          <TableCell>{room.type}</TableCell>
          <TableCell>
            <Badge variant={room.status === 'occupied' ? 'success' : 'secondary'}>
              {room.status}
            </Badge>
          </TableCell>
          <TableCell>{room.guest || '-'}</TableCell>
          <TableCell className="text-right">
            <Button variant="ghost" size="sm">
              <Eye className="w-4 h-4" />
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</div>
```

### Tabs

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

<Tabs defaultValue="rooms" className="space-y-4">
  <TabsList className="bg-white/5">
    <TabsTrigger value="rooms">
      <Building2 className="w-4 h-4 mr-2" />
      Rooms
    </TabsTrigger>
    <TabsTrigger value="devices">
      <Monitor className="w-4 h-4 mr-2" />
      Devices
    </TabsTrigger>
    <TabsTrigger value="scenes">
      <Lightbulb className="w-4 h-4 mr-2" />
      Scenes
    </TabsTrigger>
  </TabsList>

  <TabsContent value="rooms">
    <RoomsList />
  </TabsContent>
  <TabsContent value="devices">
    <DevicesList />
  </TabsContent>
  <TabsContent value="scenes">
    <ScenesList />
  </TabsContent>
</Tabs>
```

### Loading States

```tsx
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

// Spinner
<LoadingSpinner size="sm" />  // 16px
<LoadingSpinner size="md" />  // 32px
<LoadingSpinner size="lg" />  // 48px

// Full page loading
<div className="flex items-center justify-center min-h-[400px]">
  <LoadingSpinner size="lg" />
</div>

// Skeleton loading
<LoadingSkeleton rows={5} />

// Card skeleton
<div className="animate-pulse space-y-4">
  <div className="h-4 bg-white/10 rounded w-3/4"></div>
  <div className="h-4 bg-white/10 rounded w-1/2"></div>
  <div className="h-4 bg-white/10 rounded w-5/6"></div>
</div>
```

### Empty State

```tsx
import { EmptyState } from "@/components/ui/empty-state";

<EmptyState
  icon={Building2}
  title="No rooms found"
  description="Get started by adding your first room to the system."
  action={
    <Button>
      <Plus className="w-4 h-4 mr-2" />
      Add Room
    </Button>
  }
/>
```

### Pagination

```tsx
import { Pagination } from "@/components/ui/pagination";

<Pagination
  currentPage={page}
  totalPages={totalPages}
  onPageChange={setPage}
/>
```

---

## Layout Patterns

### Page Structure

```tsx
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function RoomsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-display-sm text-text-primary">
              Room Management
            </h1>
            <p className="text-text-secondary mt-1">
              Manage hotel rooms and their configurations
            </p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Room
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search rooms..." className="pl-9 bg-white/5 border-white/10" />
          </div>
          <Select>
            <SelectTrigger className="w-full sm:w-[180px] bg-white/5 border-white/10">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="occupied">Occupied</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : rooms.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No rooms found"
            description="Add your first room to get started."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map(room => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      </div>
    </DashboardLayout>
  );
}
```

### Grid Layouts

```tsx
// Stats grid
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <StatCard title="Total Rooms" value={120} icon={Building2} />
  <StatCard title="Occupied" value={85} icon={Users} />
  <StatCard title="Available" value={35} icon={CheckCircle} />
  <StatCard title="Maintenance" value={5} icon={Wrench} />
</div>

// Card grid
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
  {items.map(item => <ItemCard key={item.id} item={item} />)}
</div>

// Two column layout
<div className="grid gap-6 lg:grid-cols-2">
  <Card>Left content</Card>
  <Card>Right content</Card>
</div>

// Sidebar layout
<div className="grid gap-6 lg:grid-cols-[300px_1fr]">
  <aside>Sidebar</aside>
  <main>Main content</main>
</div>
```

### Stat Card Component

```tsx
interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
}

function StatCard({ title, value, icon: Icon, trend }: StatCardProps) {
  return (
    <Card className="bg-canvas-tertiary border-white/10">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-text-secondary text-small">{title}</p>
            <p className="text-h2 text-text-primary mt-1">{value}</p>
            {trend && (
              <p className={`text-small mt-1 ${trend.isPositive ? 'text-green-400' : 'text-red-400'}`}>
                {trend.isPositive ? '+' : ''}{trend.value}%
              </p>
            )}
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <Icon className="w-6 h-6 text-accent-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

---

## Form Patterns

### Standard Form

```tsx
<form onSubmit={handleSubmit} className="space-y-6">
  {/* Text Input */}
  <div className="space-y-2">
    <Label htmlFor="name">Device Name</Label>
    <Input
      id="name"
      value={name}
      onChange={(e) => setName(e.target.value)}
      placeholder="Enter device name"
      className="bg-white/5 border-white/10"
    />
  </div>

  {/* Select */}
  <div className="space-y-2">
    <Label>Device Type</Label>
    <Select value={type} onValueChange={setType}>
      <SelectTrigger className="bg-white/5 border-white/10">
        <SelectValue placeholder="Select type" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="ac">Air Conditioner</SelectItem>
        <SelectItem value="tv">Television</SelectItem>
      </SelectContent>
    </Select>
  </div>

  {/* Checkbox */}
  <div className="flex items-center space-x-2">
    <Checkbox
      id="enabled"
      checked={enabled}
      onCheckedChange={setEnabled}
    />
    <Label htmlFor="enabled">Enable device</Label>
  </div>

  {/* Switch */}
  <div className="flex items-center justify-between">
    <div>
      <Label>Auto Mode</Label>
      <p className="text-small text-muted-foreground">
        Automatically adjust settings
      </p>
    </div>
    <Switch checked={autoMode} onCheckedChange={setAutoMode} />
  </div>

  {/* Actions */}
  <div className="flex justify-end gap-3">
    <Button type="button" variant="outline">Cancel</Button>
    <Button type="submit">Save Device</Button>
  </div>
</form>
```

### Search with Filters

```tsx
<div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:flex-wrap">
  {/* Search */}
  <div className="relative flex-1 min-w-[200px]">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
    <Input
      placeholder="Search..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      className="pl-9 bg-white/5 border-white/10"
    />
  </div>

  {/* Status Filter */}
  <Select value={status} onValueChange={setStatus}>
    <SelectTrigger className="w-full sm:w-[150px] bg-white/5 border-white/10">
      <Filter className="w-4 h-4 mr-2" />
      <SelectValue placeholder="Status" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All</SelectItem>
      <SelectItem value="active">Active</SelectItem>
      <SelectItem value="inactive">Inactive</SelectItem>
    </SelectContent>
  </Select>

  {/* Date Filter */}
  <Select value={dateRange} onValueChange={setDateRange}>
    <SelectTrigger className="w-full sm:w-[150px] bg-white/5 border-white/10">
      <Calendar className="w-4 h-4 mr-2" />
      <SelectValue placeholder="Date" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="today">Today</SelectItem>
      <SelectItem value="week">This Week</SelectItem>
      <SelectItem value="month">This Month</SelectItem>
    </SelectContent>
  </Select>
</div>
```

---

## Data Display

### Status Indicators

```tsx
// Status dot
<div className="flex items-center gap-2">
  <div className="w-2 h-2 rounded-full bg-green-500"></div>
  <span>Online</span>
</div>

// Status with pulse
<div className="flex items-center gap-2">
  <div className="relative">
    <div className="w-2 h-2 rounded-full bg-green-500"></div>
    <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 animate-ping"></div>
  </div>
  <span>Live</span>
</div>

// Status badge mapping
const STATUS_CONFIG = {
  online: { variant: 'success', label: 'Online', dot: 'bg-green-500' },
  offline: { variant: 'secondary', label: 'Offline', dot: 'bg-gray-500' },
  error: { variant: 'destructive', label: 'Error', dot: 'bg-red-500' },
  pending: { variant: 'warning', label: 'Pending', dot: 'bg-yellow-500' },
};
```

### Data Cards

```tsx
// IoT Device Card
<Card className="bg-canvas-tertiary border-white/10 hover:border-white/20 transition-colors">
  <CardContent className="p-4">
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white/5 rounded-lg">
          <Lightbulb className="w-5 h-5 text-accent-primary" />
        </div>
        <div>
          <h3 className="font-medium text-text-primary">Living Room Light</h3>
          <p className="text-small text-muted-foreground">Philips Hue</p>
        </div>
      </div>
      <Switch checked={isOn} onCheckedChange={toggle} />
    </div>

    <div className="mt-4 flex items-center justify-between text-small">
      <span className="text-muted-foreground">Brightness</span>
      <span className="text-text-primary">75%</span>
    </div>

    <div className="mt-2">
      <Slider value={[brightness]} onValueChange={setBrightness} max={100} />
    </div>
  </CardContent>
</Card>
```

### Timeline / Activity Log

```tsx
<div className="space-y-4">
  {activities.map((activity, index) => (
    <div key={activity.id} className="flex gap-4">
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
          <activity.icon className="w-4 h-4 text-accent-primary" />
        </div>
        {index < activities.length - 1 && (
          <div className="w-px h-full bg-white/10 my-2"></div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 pb-4">
        <p className="text-text-primary">{activity.title}</p>
        <p className="text-small text-muted-foreground">{activity.description}</p>
        <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
      </div>
    </div>
  ))}
</div>
```

---

## Animations

### Transition Classes

```tsx
// Standard transitions
className="transition-colors duration-200"  // Color changes
className="transition-opacity duration-200"  // Opacity changes
className="transition-transform duration-200" // Transform changes
className="transition-all duration-300"      // All properties

// Hover effects
className="hover:bg-white/5 transition-colors"
className="hover:scale-105 transition-transform"
className="hover:shadow-lg transition-shadow"
```

### Animation Classes

```tsx
// Fade in
className="animate-fade-in"      // Fade in from opacity 0
className="animate-fade-in-up"   // Fade in + slide up

// Scale
className="animate-scale-in"     // Scale from 0 to 1

// Slide
className="animate-slide-in-left"
className="animate-slide-in-right"

// Pulse/Glow
className="animate-pulse-glow"   // Subtle pulse effect

// Stagger children
className="animate-stagger"      // Stagger child animations

// Skeleton shimmer
className="animate-shimmer"      // Loading shimmer effect
```

### Loading Animation

```tsx
// Skeleton with shimmer
<div className="relative overflow-hidden bg-white/5 rounded-lg">
  <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
</div>

// Pulse animation
<div className="animate-pulse bg-white/10 rounded-lg h-4 w-3/4"></div>
```

---

## Responsive Design

### Breakpoints

| Breakpoint | Width | Usage |
|------------|-------|-------|
| `sm` | 640px | Small tablets |
| `md` | 768px | Tablets |
| `lg` | 1024px | Laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large screens |

### Common Patterns

```tsx
// Hide on mobile, show on desktop
className="hidden md:block"
className="md:hidden"  // Show on mobile only

// Stack on mobile, row on desktop
className="flex flex-col sm:flex-row"

// Full width mobile, fixed width desktop
className="w-full sm:w-auto"
className="w-full sm:w-[200px]"

// Grid responsive
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"

// Padding responsive
className="p-4 md:p-6 lg:p-8"

// Text size responsive
className="text-h2 md:text-h1 lg:text-display-sm"
```

### Mobile-First Example

```tsx
// Mobile: Stack, Desktop: Side by side
<div className="flex flex-col lg:flex-row gap-6">
  {/* Sidebar - full width on mobile, fixed on desktop */}
  <aside className="w-full lg:w-80 lg:flex-shrink-0">
    <Card>Sidebar Content</Card>
  </aside>

  {/* Main - full width on both */}
  <main className="flex-1">
    <Card>Main Content</Card>
  </main>
</div>
```

---

## Accessibility

### Focus States

```tsx
// All interactive elements should have visible focus
className="focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:outline-none"

// Button focus
<Button className="focus-visible:ring-2 focus-visible:ring-accent-primary">
  Action
</Button>
```

### ARIA Labels

```tsx
// Icon buttons must have aria-label
<Button variant="ghost" size="icon" aria-label="Close dialog">
  <X className="w-4 h-4" />
</Button>

// Loading states
<div aria-busy="true" aria-live="polite">
  <LoadingSpinner />
</div>

// Error messages
<Input aria-invalid="true" aria-describedby="email-error" />
<p id="email-error" className="text-red-400 text-sm">Invalid email</p>
```

### Screen Reader Text

```tsx
// Visually hidden but accessible
<span className="sr-only">Close menu</span>

// Skip link
<a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-accent-primary text-white px-4 py-2 rounded-md">
  Skip to main content
</a>
```

### Reduced Motion

```css
/* Đã được định nghĩa trong globals.css */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Code Examples

### Complete IoT Device Page

```tsx
'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Pagination } from '@/components/ui/pagination';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Search, Plus, Monitor, Lightbulb, Thermometer,
  Power, Settings, MoreVertical
} from 'lucide-react';

interface Device {
  id: string;
  name: string;
  type: 'light' | 'ac' | 'tv' | 'sensor';
  room: string;
  status: 'online' | 'offline';
  isOn: boolean;
}

const DEVICE_ICONS = {
  light: Lightbulb,
  ac: Thermometer,
  tv: Monitor,
  sensor: Power,
};

export default function IoTDevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchDevices();
  }, [search, typeFilter, statusFilter, page]);

  async function fetchDevices() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
        ...(search && { search }),
        ...(typeFilter !== 'all' && { type: typeFilter }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });

      const res = await fetch(`/api/iot/devices?${params}`);
      const data = await res.json();

      setDevices(data.devices);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Failed to fetch devices:', error);
    } finally {
      setLoading(false);
    }
  }

  async function toggleDevice(id: string, isOn: boolean) {
    try {
      await fetch(`/api/iot/devices/${id}/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOn }),
      });

      setDevices(prev =>
        prev.map(d => d.id === id ? { ...d, isOn } : d)
      );
    } catch (error) {
      console.error('Failed to toggle device:', error);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-display-sm text-text-primary">
              IoT Devices
            </h1>
            <p className="text-text-secondary mt-1">
              Manage smart devices across all rooms
            </p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Device
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Devices"
            value={156}
            icon={Monitor}
          />
          <StatCard
            title="Online"
            value={142}
            icon={Power}
            trend={{ value: 2.5, isPositive: true }}
          />
          <StatCard
            title="Offline"
            value={14}
            icon={Power}
          />
          <StatCard
            title="Rooms"
            value={48}
            icon={Building2}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search devices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white/5 border-white/10"
            />
          </div>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-[150px] bg-white/5 border-white/10">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="light">Lights</SelectItem>
              <SelectItem value="ac">AC</SelectItem>
              <SelectItem value="tv">TV</SelectItem>
              <SelectItem value="sensor">Sensors</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[150px] bg-white/5 border-white/10">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingSpinner size="lg" />
          </div>
        ) : devices.length === 0 ? (
          <EmptyState
            icon={Monitor}
            title="No devices found"
            description="Add your first IoT device to get started."
            action={
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Device
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {devices.map((device) => {
              const Icon = DEVICE_ICONS[device.type];
              return (
                <Card
                  key={device.id}
                  className="bg-canvas-tertiary border-white/10 hover:border-white/20 transition-colors"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${device.isOn ? 'bg-accent-primary/20' : 'bg-white/5'}`}>
                          <Icon className={`w-5 h-5 ${device.isOn ? 'text-accent-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <div>
                          <h3 className="font-medium text-text-primary">{device.name}</h3>
                          <p className="text-small text-muted-foreground">{device.room}</p>
                        </div>
                      </div>
                      <Switch
                        checked={device.isOn}
                        onCheckedChange={(checked) => toggleDevice(device.id, checked)}
                        disabled={device.status === 'offline'}
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <Badge variant={device.status === 'online' ? 'success' : 'secondary'}>
                        <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          device.status === 'online' ? 'bg-green-400' : 'bg-gray-400'
                        }`} />
                        {device.status}
                      </Badge>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </DashboardLayout>
  );
}
```

### Complete PMS Booking Page

```tsx
'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Search, Plus, Calendar, Users, Building2,
  Eye, Edit, CheckCircle, Clock, XCircle
} from 'lucide-react';
import { format } from 'date-fns';

interface Booking {
  id: string;
  guestName: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  totalAmount: number;
}

const STATUS_CONFIG = {
  confirmed: { variant: 'warning' as const, icon: Clock, label: 'Confirmed' },
  checked_in: { variant: 'success' as const, icon: CheckCircle, label: 'Checked In' },
  checked_out: { variant: 'secondary' as const, icon: CheckCircle, label: 'Checked Out' },
  cancelled: { variant: 'destructive' as const, icon: XCircle, label: 'Cancelled' },
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    fetchBookings();
  }, [search, statusFilter, page]);

  async function fetchBookings() {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      });

      const res = await fetch(`/api/pms/bookings?${params}`);
      const data = await res.json();

      setBookings(data.bookings);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-display-sm text-text-primary">
              Bookings
            </h1>
            <p className="text-text-secondary mt-1">
              Manage hotel reservations and guest check-ins
            </p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Booking
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-canvas-tertiary border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Calendar className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-small text-muted-foreground">Today's Arrivals</p>
                  <p className="text-h3 text-text-primary">12</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-canvas-tertiary border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-small text-muted-foreground">Checked In</p>
                  <p className="text-h3 text-text-primary">85</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-canvas-tertiary border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/10 rounded-lg">
                  <Clock className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <p className="text-small text-muted-foreground">Pending</p>
                  <p className="text-h3 text-text-primary">8</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-canvas-tertiary border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Users className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-small text-muted-foreground">Today's Departures</p>
                  <p className="text-h3 text-text-primary">6</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by guest name or room..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white/5 border-white/10"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px] bg-white/5 border-white/10">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="checked_in">Checked In</SelectItem>
              <SelectItem value="checked_out">Checked Out</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingSpinner size="lg" />
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No bookings found"
            description="Create your first booking to get started."
            action={
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Booking
              </Button>
            }
          />
        ) : (
          <div className="rounded-xl border border-white/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-white/5 hover:bg-white/5">
                  <TableHead>Guest</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const status = STATUS_CONFIG[booking.status];
                  return (
                    <TableRow key={booking.id} className="hover:bg-white/5">
                      <TableCell>
                        <div>
                          <p className="font-medium text-text-primary">{booking.guestName}</p>
                          <p className="text-small text-muted-foreground">ID: {booking.id}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-text-primary">{booking.roomNumber}</p>
                          <p className="text-small text-muted-foreground">{booking.roomType}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-text-secondary">
                        {format(new Date(booking.checkIn), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell className="text-text-secondary">
                        {format(new Date(booking.checkOut), 'dd MMM yyyy')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>
                          <status.icon className="w-3 h-3 mr-1" />
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-text-primary font-medium">
                        ${booking.totalAmount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setSelectedBooking(booking)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}

        {/* Booking Detail Dialog */}
        <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Booking Details</DialogTitle>
            </DialogHeader>
            {selectedBooking && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-small text-muted-foreground">Guest Name</p>
                    <p className="text-text-primary">{selectedBooking.guestName}</p>
                  </div>
                  <div>
                    <p className="text-small text-muted-foreground">Room</p>
                    <p className="text-text-primary">{selectedBooking.roomNumber}</p>
                  </div>
                  <div>
                    <p className="text-small text-muted-foreground">Check In</p>
                    <p className="text-text-primary">
                      {format(new Date(selectedBooking.checkIn), 'dd MMM yyyy')}
                    </p>
                  </div>
                  <div>
                    <p className="text-small text-muted-foreground">Check Out</p>
                    <p className="text-text-primary">
                      {format(new Date(selectedBooking.checkOut), 'dd MMM yyyy')}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setSelectedBooking(null)}>
                    Close
                  </Button>
                  <Button>Check In Guest</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
```

---

## Quick Reference

### Import Paths

```tsx
// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

// Loading States
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { LoadingSkeleton } from '@/components/ui/loading-skeleton';
import { EmptyState } from '@/components/ui/empty-state';

// Layout
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Pagination } from '@/components/ui/pagination';

// Icons (Lucide)
import { Search, Plus, Edit, Trash2, Eye, Settings, ... } from 'lucide-react';
```

### Common Class Patterns

```tsx
// Page container
className="space-y-6"

// Card
className="bg-canvas-tertiary border-white/10"

// Input/Select
className="bg-white/5 border-white/10"

// Table container
className="rounded-xl border border-white/10 overflow-hidden"

// Grid layouts
className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"

// Flex row with gap
className="flex items-center gap-3"

// Responsive stack
className="flex flex-col sm:flex-row gap-3 sm:gap-4"

// Text colors
className="text-text-primary"      // Main text
className="text-text-secondary"    // Secondary
className="text-muted-foreground"  // Muted

// Transitions
className="transition-colors hover:bg-white/5"
```

---

*Design System maintained by Frontend Team*
*Last updated: 19/01/2026*
