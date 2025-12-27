# Factory Asset Tracking System - UI/UX Template Guide

This comprehensive guide documents all design patterns, components, styling conventions, and interaction patterns used in the Factory Asset Tracking System. Use this as a reference when building new features to maintain consistency.

---

## 📐 Design System Foundation

### Design Principles
- **Material Design** principles for visual hierarchy
- **WCAG AA Accessibility** standards compliance
- **Factory-themed** industrial aesthetic
- **Mobile-first** responsive design
- **Touch-friendly** interactions (44px minimum)

---

## 🎨 Color Palette & Theme

### Light Theme (Default)
```css
--background: #ffffff
--foreground: oklch(0.145 0 0)              /* Near black text */
--primary: #030213                           /* Dark navy - primary actions */
--primary-foreground: oklch(1 0 0)          /* White text on primary */
--secondary: oklch(0.95 0.0058 264.53)      /* Light gray-blue */
--secondary-foreground: #030213              /* Dark text on secondary */
--muted: #ececf0                             /* Subtle backgrounds */
--muted-foreground: #717182                  /* Muted text */
--accent: #e9ebef                            /* Hover states */
--accent-foreground: #030213                 /* Text on accent */
--destructive: #d4183d                       /* Red for danger */
--destructive-foreground: #ffffff            /* White on red */
--border: rgba(0, 0, 0, 0.1)                /* Subtle borders */
--input-background: #f3f3f5                  /* Input field background */
--card: #ffffff                              /* Card background */
--ring: oklch(0.708 0 0)                    /* Focus ring color */
```

### Status Colors (Custom for Factory Context)
```css
/* Green - Good/Active/Completed */
bg-green-100 text-green-800 border-green-200
bg-green-50 text-green-600

/* Blue - In Transit/Neutral */
bg-blue-100 text-blue-800 border-blue-200
bg-blue-50 text-blue-600

/* Yellow - Warning/Pending */
bg-yellow-100 text-yellow-800 border-yellow-200
bg-yellow-50 text-yellow-600

/* Red - Error/Inactive/Rejected */
bg-red-100 text-red-800 border-red-200
bg-red-50 text-red-600

/* Purple - Approved */
bg-purple-100 text-purple-800 border-purple-200

/* Gray - Disabled/Unknown */
bg-gray-100 text-gray-800 border-gray-200
```

### Chart Colors
```css
--chart-1: oklch(0.646 0.222 41.116)    /* Orange */
--chart-2: oklch(0.6 0.118 184.704)     /* Teal */
--chart-3: oklch(0.398 0.07 227.392)    /* Blue */
--chart-4: oklch(0.828 0.189 84.429)    /* Yellow */
--chart-5: oklch(0.769 0.188 70.08)     /* Green */
```

---

## 📝 Typography System

### Font Hierarchy (Auto-applied via globals.css)

**DO NOT** manually add Tailwind font classes (`text-2xl`, `font-bold`, etc.) unless explicitly changing from defaults.

```css
h1: 
  font-size: var(--text-2xl)
  font-weight: 500 (medium)
  line-height: 1.5

h2:
  font-size: var(--text-xl)
  font-weight: 500 (medium)
  line-height: 1.5

h3:
  font-size: var(--text-lg)
  font-weight: 500 (medium)
  line-height: 1.5

h4:
  font-size: var(--text-base)
  font-weight: 500 (medium)
  line-height: 1.5

p, input:
  font-size: var(--text-base)
  font-weight: 400 (normal)
  line-height: 1.5

label, button:
  font-size: var(--text-base)
  font-weight: 500 (medium)
  line-height: 1.5
```

### Text Color Classes
```tsx
// Primary text (default)
className="text-foreground"

// Secondary/muted text
className="text-muted-foreground"

// Links/interactive
className="text-primary"

// Error states
className="text-destructive"

// Success
className="text-green-600"

// Warning
className="text-yellow-600"
```

---

## 🧱 Component Patterns

### 1. Button Component

```tsx
import { Button } from '../ui/button';

// Button Variants
<Button variant="default">Primary Action</Button>
<Button variant="secondary">Secondary Action</Button>
<Button variant="outline">Outlined</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="destructive">Delete</Button>
<Button variant="link">Link Style</Button>

// Button Sizes
<Button size="default">Default</Button>
<Button size="sm">Small</Button>
<Button size="lg">Large</Button>
<Button size="icon">Icon Only</Button>

// With Icons (lucide-react)
import { Plus, Trash2, Save } from 'lucide-react';
<Button>
  <Plus className="h-4 w-4 mr-2" />
  Add New
</Button>

// Accessibility minimum size (44px for touch)
<Button className="min-h-[44px]">Touch Friendly</Button>

// Disabled state
<Button disabled>Disabled</Button>
```

**Best Practices:**
- Use `variant="default"` for primary actions
- Use `variant="outline"` for secondary actions
- Use `variant="destructive"` for delete/cancel
- Always use `className="min-h-[44px]"` for mobile accessibility
- Icons should be `h-4 w-4` with `mr-2` spacing

---

### 2. Card Component

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card';

// Standard card structure
<Card className="p-6">
  <h3 className="mb-4">Card Title</h3>
  <div>Content here</div>
</Card>

// With semantic structure
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Optional description</CardDescription>
  </CardHeader>
  <CardContent>
    Main content
  </CardContent>
  <CardFooter>
    Footer actions
  </CardFooter>
</Card>

// Status-based borders (for KPIs, alerts)
<Card className={`p-6 border-2 ${statusColors[status]} transition-all hover:shadow-md`}>
  {/* Content */}
</Card>

// Nested cards (for lists)
<Card className="p-4 border-2">
  {/* List item */}
</Card>
```

**Best Practices:**
- Use `p-6` for standard padding
- Use `border-2` for emphasized cards
- Use `hover:shadow-md` for interactive cards
- Cards should have rounded corners (default: `rounded-xl`)

---

### 3. Input Fields

```tsx
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

// Standard text input with label
<div className="space-y-2">
  <Label htmlFor="asset-name">Asset Name</Label>
  <Input 
    id="asset-name" 
    placeholder="Enter asset name"
    className="min-h-[44px]"
    value={value}
    onChange={(e) => setValue(e.target.value)}
  />
</div>

// Disabled/read-only field
<Input 
  id="current-location"
  value={currentLocation}
  disabled 
  className="min-h-[44px]" 
/>

// Search input with icon
<div className="relative">
  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
  <Input
    type="search"
    placeholder="Search..."
    className="pl-9 bg-input-background"
  />
</div>

// Textarea for long text
<Textarea 
  id="reason" 
  placeholder="Enter details here" 
  rows={3}
  value={reason}
  onChange={(e) => setReason(e.target.value)}
/>
```

**Best Practices:**
- Always wrap in `<div className="space-y-2">` with Label
- Use `className="min-h-[44px]"` for accessibility
- Use `bg-input-background` for consistent styling
- Icons in inputs: `absolute left-3 top-1/2 -translate-y-1/2`
- Add `pl-9` to input when left icon present

---

### 4. Select Dropdowns

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Label } from '../ui/label';

// Standard select
<div className="space-y-2">
  <Label htmlFor="category">Category</Label>
  <Select value={category} onValueChange={setCategory}>
    <SelectTrigger id="category" className="min-h-[44px]">
      <SelectValue placeholder="Select category" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="tool_room_spm">Tool Room SPM</SelectItem>
      <SelectItem value="cnc_machine">CNC Machine</SelectItem>
      <SelectItem value="workstation">Workstation</SelectItem>
      <SelectItem value="material_handling">Material Handling</SelectItem>
    </SelectContent>
  </Select>
</div>

// With dynamic data
<SelectContent>
  {assets.map((asset) => (
    <SelectItem key={asset.id} value={asset.id}>
      {asset.name} ({asset.asset_uid})
    </SelectItem>
  ))}
</SelectContent>
```

**Best Practices:**
- Always use `className="min-h-[44px]"` on SelectTrigger
- Use `placeholder` for empty state guidance
- Show additional context in parentheses (e.g., UID)

---

### 5. Badge Component

```tsx
import { Badge } from '../ui/badge';

// Standard badge variants
<Badge variant="default">Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="outline">Outline</Badge>
<Badge variant="destructive">Destructive</Badge>

// Status badges (custom colors)
const getStatusColor = (status: string) => {
  switch (status) {
    case 'Completed':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'In Transit':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'Approved':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'Rejected':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

<Badge variant="outline" className={getStatusColor(status)}>
  {status}
</Badge>

// Notification badge (small counter)
<Badge className="h-5 w-5 flex items-center justify-center p-0 text-xs">
  3
</Badge>
```

**Best Practices:**
- Use `variant="outline"` with custom status colors
- Keep text short (1-2 words)
- Use for status indicators, categories, counts

---

### 6. Dialog/Modal Component

```tsx
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';

// Standard dialog structure
const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent className="sm:max-w-[600px]">
    <DialogHeader>
      <DialogTitle>Dialog Title</DialogTitle>
      <DialogDescription>
        Brief description of what this dialog does
      </DialogDescription>
    </DialogHeader>
    
    <div className="space-y-4 py-4">
      {/* Form fields or content */}
    </div>
    
    <DialogFooter>
      <Button variant="outline" onClick={() => setOpen(false)}>
        Cancel
      </Button>
      <Button onClick={handleSubmit}>
        Submit
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>

// Common dialog sizes
className="sm:max-w-[425px]"  // Small dialog
className="sm:max-w-[600px]"  // Medium dialog (default)
className="sm:max-w-[800px]"  // Large dialog
```

**Best Practices:**
- Always include DialogHeader with Title and Description
- Use `space-y-4 py-4` for content spacing
- DialogFooter: Cancel (outline) on left, Action (default) on right
- Keep modals focused on single task

---

### 7. Table Component

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

// Standard table structure
<div className="rounded-md border overflow-x-auto">
  <Table>
    <TableHeader>
      <TableRow className="bg-muted/50">
        <TableHead>Asset Name</TableHead>
        <TableHead>Category</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Location</TableHead>
        <TableHead>Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {items.map((item) => (
        <TableRow key={item.id}>
          <TableCell>{item.name}</TableCell>
          <TableCell>{item.category}</TableCell>
          <TableCell>
            <Badge variant="outline" className={getStatusColor(item.status)}>
              {item.status}
            </Badge>
          </TableCell>
          <TableCell>{item.location}</TableCell>
          <TableCell>
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4" />
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</div>

// Empty state
{items.length === 0 && (
  <div className="text-center py-12 text-muted-foreground">
    <Icon className="h-12 w-12 mx-auto mb-3 opacity-50" />
    <p>No items found</p>
  </div>
)}
```

**Best Practices:**
- Wrap table in `rounded-md border overflow-x-auto`
- Use `bg-muted/50` for header background
- Use Badges for status columns
- Use icon-only buttons for action columns
- Include empty state messaging

---

### 8. Tabs Component

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

// Standard tabs
<Tabs defaultValue="pending" className="w-full">
  <TabsList className="w-full sm:w-auto grid grid-cols-4 sm:inline-grid">
    <TabsTrigger value="pending">
      Pending ({pendingCount})
    </TabsTrigger>
    <TabsTrigger value="approved">
      Approved ({approvedCount})
    </TabsTrigger>
    <TabsTrigger value="transit">
      In Transit ({transitCount})
    </TabsTrigger>
    <TabsTrigger value="completed">
      Completed ({completedCount})
    </TabsTrigger>
  </TabsList>

  <TabsContent value="pending">
    <Card className="p-6">
      {/* Pending content */}
    </Card>
  </TabsContent>
  
  {/* Other tab contents... */}
</Tabs>
```

**Best Practices:**
- Show counts in tab labels when applicable
- Use responsive grid for mobile: `grid grid-cols-4 sm:inline-grid`
- Wrap content in Card component
- Keep 3-5 tabs maximum for usability

---

### 9. Progress Bars

```tsx
import { Progress } from '../ui/progress';

// Standard progress bar
<div className="space-y-2">
  <div className="flex items-center justify-between">
    <Label>Completion</Label>
    <span className="text-sm text-muted-foreground">{value}%</span>
  </div>
  <Progress value={value} className="h-2" />
</div>

// SLA timer with progress
<div className="mt-3">
  <p className="text-sm text-muted-foreground mb-1">SLA Timer</p>
  <div className="flex items-center gap-2">
    <Progress value={slaProgress} className="flex-1" />
    <span className="text-sm whitespace-nowrap">
      {slaHours}h SLA
    </span>
  </div>
</div>
```

**Best Practices:**
- Show percentage or time remaining
- Use with labels for context
- Color code based on status (green → yellow → red)

---

### 10. Avatar Component

```tsx
import { Avatar, AvatarFallback } from '../ui/avatar';

// User avatar with initials
const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

<Avatar className="h-8 w-8">
  <AvatarFallback className="bg-primary text-primary-foreground">
    {getInitials(user.name)}
  </AvatarFallback>
</Avatar>

// Common sizes
className="h-8 w-8"   // Small (navbar)
className="h-10 w-10" // Medium
className="h-12 w-12" // Large
```

---

## 🎯 Layout Patterns

### Page Header Pattern

```tsx
// Standard page header
<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
  <div>
    <h1>Page Title</h1>
    <p className="text-muted-foreground mt-1">
      Brief description of this page
    </p>
  </div>
  <Button onClick={handleAction} className="min-h-[44px]">
    <Plus className="h-4 w-4 mr-2" />
    Primary Action
  </Button>
</div>
```

### Filter Bar Pattern

```tsx
// Search and filters
<div className="flex flex-col sm:flex-row gap-4 mb-6">
  <div className="flex-1 relative">
    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    <Input
      type="search"
      placeholder="Search..."
      className="pl-9"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </div>
  
  <Select value={filter1} onValueChange={setFilter1}>
    <SelectTrigger className="sm:w-[200px] min-h-[44px]">
      <SelectValue placeholder="Filter 1" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All</SelectItem>
      {/* Options... */}
    </SelectContent>
  </Select>
  
  <Select value={filter2} onValueChange={setFilter2}>
    <SelectTrigger className="sm:w-[200px] min-h-[44px]">
      <SelectValue placeholder="Filter 2" />
    </SelectTrigger>
    <SelectContent>
      {/* Options... */}
    </SelectContent>
  </Select>
</div>
```

### Grid Layout Pattern

```tsx
// Responsive grid (KPI cards, dashboard widgets)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  {items.map((item) => (
    <Card key={item.id}>
      {/* Card content */}
    </Card>
  ))}
</div>

// 2-column grid (forms)
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
  <div className="space-y-2">
    {/* Field 1 */}
  </div>
  <div className="space-y-2">
    {/* Field 2 */}
  </div>
</div>
```

### List Item Pattern (Movement Cards)

```tsx
// Horizontal card with actions
<Card className="p-4 border-2">
  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
    {/* Left: Information */}
    <div className="flex-1">
      <div className="flex items-center gap-2 mb-2">
        <h4>{title}</h4>
        <Badge variant="outline" className={getStatusColor(status)}>
          {status}
        </Badge>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm mt-3">
        <div>
          <p className="text-muted-foreground">Label</p>
          <p className="mt-0.5">{value}</p>
        </div>
        {/* More fields... */}
      </div>
    </div>
    
    {/* Right: Actions */}
    <div className="flex gap-2 lg:flex-col">
      <Button className="flex-1 lg:flex-none min-h-[44px]">
        Action
      </Button>
    </div>
  </div>
</Card>
```

---

## 📱 Responsive Design Patterns

### Breakpoints (Tailwind)
```
sm:  640px  (tablet portrait)
md:  768px  (tablet landscape)
lg:  1024px (desktop)
xl:  1280px (large desktop)
2xl: 1536px (extra large)
```

### Mobile-First Approach

```tsx
// Stack on mobile, row on desktop
className="flex flex-col sm:flex-row gap-4"

// Full width on mobile, auto on desktop
className="w-full sm:w-auto"

// Grid: 1 col mobile, 2 tablet, 4 desktop
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"

// Hide on mobile, show on desktop
className="hidden md:block"

// Show on mobile, hide on desktop
className="block md:hidden"

// Text alignment
className="text-center sm:text-left"
```

### Touch Targets (Accessibility)

```tsx
// Minimum 44x44px for touch
<Button className="min-h-[44px]">Touch Friendly</Button>
<SelectTrigger className="min-h-[44px]">...</SelectTrigger>
<Input className="min-h-[44px]" />

// Icon buttons
<Button size="icon" className="size-9">
  <Icon className="h-4 w-4" />
</Button>
```

---

## 🔔 Notification Patterns

### Toast Notifications

```tsx
import { toast } from 'sonner@2.0.3';

// Success
toast.success('Asset created successfully');

// Error
toast.error('Failed to save asset');

// Info
toast.info('Data has been updated');

// Warning
toast.warning('Please review the information');

// With description
toast.success('Asset created', {
  description: 'Asset SPM-001 has been registered',
});
```

**Best Practices:**
- Use after successful actions
- Keep messages concise (5-8 words)
- Use appropriate severity level

---

## ⚡ Loading States

### Spinner Pattern

```tsx
// Full page loading
{loading && (
  <div className="text-center py-12">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
  </div>
)}

// Inline loading
{loading ? (
  <div className="flex items-center justify-center py-4">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
  </div>
) : (
  <Content />
)}
```

### Skeleton Loading (Future Enhancement)

```tsx
import { Skeleton } from '../ui/skeleton';

<Card className="p-6">
  <Skeleton className="h-6 w-48 mb-4" />
  <Skeleton className="h-4 w-full mb-2" />
  <Skeleton className="h-4 w-3/4" />
</Card>
```

---

## 🎭 Empty State Patterns

```tsx
import { Icon } from 'lucide-react';

// Generic empty state
<div className="text-center py-12 text-muted-foreground">
  <Icon className="h-12 w-12 mx-auto mb-3 opacity-50" />
  <p>No items found</p>
</div>

// With call to action
<div className="text-center py-12">
  <Icon className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
  <h3 className="mb-2">No assets registered</h3>
  <p className="text-muted-foreground mb-4">
    Get started by adding your first asset
  </p>
  <Button onClick={handleAdd}>
    <Plus className="h-4 w-4 mr-2" />
    Add Asset
  </Button>
</div>
```

---

## 🎨 Icon Usage (lucide-react)

### Standard Icon Sizes

```tsx
// Small (16px) - inline with text
<Icon className="h-4 w-4" />

// Medium (20px) - buttons, badges
<Icon className="h-5 w-5" />

// Large (24px) - standalone icons
<Icon className="h-6 w-6" />

// Extra large (48px) - empty states
<Icon className="h-12 w-12" />

// With spacing in buttons
<Icon className="h-4 w-4 mr-2" />  // Left icon
<Icon className="h-4 w-4 ml-2" />  // Right icon
```

### Common Icons

```tsx
import { 
  Plus,           // Add new
  Search,         // Search
  Filter,         // Filtering
  Download,       // Export/download
  Upload,         // Import/upload
  QrCode,         // QR codes
  Eye,            // View
  Edit,           // Edit
  Trash2,         // Delete
  Save,           // Save
  X,              // Close/cancel
  Check,          // Confirm
  CheckCircle,    // Success
  XCircle,        // Error/reject
  AlertCircle,    // Warning
  Info,           // Information
  Clock,          // Time/pending
  User,           // User
  Settings,       // Settings
  LogOut,         // Logout
  Bell,           // Notifications
  MoreHorizontal, // More options
  ChevronRight,   // Navigation
  ArrowUpDown,    // Sorting
  ArrowUpIcon,    // Increase
  ArrowDownIcon,  // Decrease
} from 'lucide-react';
```

---

## 🔐 Form Patterns

### Standard Form Structure

```tsx
const [formData, setFormData] = useState({
  field1: '',
  field2: '',
});

const handleSubmit = () => {
  // Validation
  if (!formData.field1 || !formData.field2) {
    toast.error('Please fill in all required fields');
    return;
  }
  
  // Submit logic
  // ...
  
  toast.success('Saved successfully');
};

return (
  <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>Form Title</DialogTitle>
        <DialogDescription>Brief description</DialogDescription>
      </DialogHeader>
      
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="field1">Field 1 *</Label>
          <Input
            id="field1"
            placeholder="Enter value"
            className="min-h-[44px]"
            value={formData.field1}
            onChange={(e) => setFormData({ ...formData, field1: e.target.value })}
          />
        </div>
        
        {/* More fields... */}
      </div>
      
      <DialogFooter>
        <Button variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>
          Submit
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);
```

### Field Validation States

```tsx
// Required field indicator
<Label htmlFor="name">Asset Name *</Label>

// Error state
<Input
  id="name"
  aria-invalid={error ? "true" : undefined}
  className={error ? "border-destructive" : ""}
/>
{error && (
  <p className="text-sm text-destructive mt-1">{error}</p>
)}

// Helper text
<p className="text-sm text-muted-foreground mt-1">
  Enter a unique identifier for this asset
</p>
```

---

## 📊 Dashboard Patterns

### KPI Card Pattern

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  <Card className={`p-6 border-2 ${statusColors[status]} transition-all hover:shadow-md`}>
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-2">
        <h3 className="text-muted-foreground">KPI Title</h3>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger>
              <InfoIcon className="h-4 w-4 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-xs">{tooltip}</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1 ${trendColors[status]}`}>
          {trend > 0 ? <ArrowUpIcon className="h-4 w-4" /> : <ArrowDownIcon className="h-4 w-4" />}
          <span className="text-sm">{Math.abs(trend)}%</span>
        </div>
      )}
    </div>
    <div className="flex items-baseline gap-2">
      <h2 className={trendColors[status]}>{value}</h2>
      {unit && <span className="text-muted-foreground">{unit}</span>}
    </div>
  </Card>
</div>
```

---

## 🎬 Animation & Transitions

### Standard Transitions

```tsx
// Hover effects
className="transition-all hover:shadow-md"
className="transition-colors hover:bg-accent"
className="transition-opacity hover:opacity-100"

// Focus states (auto-applied)
className="focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"

// Loading spinners
className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"

// Fade in/out (dialogs)
className="data-[state=open]:animate-in data-[state=closed]:animate-out"
className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
```

---

## ♿ Accessibility Guidelines

### WCAG AA Compliance

1. **Color Contrast**: All text meets 4.5:1 ratio
2. **Touch Targets**: Minimum 44x44px for interactive elements
3. **Focus Indicators**: Clear focus rings on all interactive elements
4. **Semantic HTML**: Proper heading hierarchy (h1 → h2 → h3)
5. **ARIA Labels**: Screen reader support

### Implementation

```tsx
// Accessible button
<Button className="min-h-[44px]">
  <Icon className="h-4 w-4 mr-2" />
  <span className="sr-only">Screen reader text</span>
</Button>

// Accessible form
<Label htmlFor="unique-id">Label Text</Label>
<Input 
  id="unique-id"
  aria-describedby="helper-text"
  aria-invalid={error ? "true" : undefined}
/>
<p id="helper-text" className="text-sm text-muted-foreground">
  Helper text
</p>

// Skip to content
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to content
</a>
```

---

## 🛠️ Utility Patterns

### Spacing System

```tsx
// Vertical spacing (space-y)
<div className="space-y-2">  {/* 8px */}
<div className="space-y-4">  {/* 16px */}
<div className="space-y-6">  {/* 24px */}

// Horizontal spacing (space-x)
<div className="flex space-x-2">  {/* 8px */}
<div className="flex gap-4">    {/* 16px */}

// Margin
className="mb-3"   {/* margin-bottom: 12px */}
className="mt-1"   {/* margin-top: 4px */}
className="mx-auto" {/* center horizontally */}

// Padding
className="p-6"    {/* 24px all sides */}
className="px-3"   {/* 12px left/right */}
className="py-4"   {/* 16px top/bottom */}
```

### Common Utility Classes

```tsx
// Flexbox
className="flex items-center justify-between"
className="flex flex-col gap-4"
className="flex-1"  {/* flex: 1 */}

// Grid
className="grid grid-cols-2 gap-4"
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4"

// Text
className="text-sm"
className="text-muted-foreground"
className="whitespace-nowrap"
className="truncate"

// Borders
className="border"
className="border-2"
className="border-t"  {/* top only */}
className="rounded-md"
className="rounded-xl"

// Shadows
className="shadow-sm"
className="shadow-md"
className="hover:shadow-lg"
```

---

## 📋 Data Display Patterns

### Status Badge Mapping

```tsx
// Asset Status
const statusMap = {
  'active': 'Active',
  'maintenance': 'Under Maintenance',
  'inactive': 'Inactive',
  'retired': 'Retired',
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'maintenance':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'inactive':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'retired':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

<Badge variant="outline" className={getStatusColor(asset.status)}>
  {statusMap[asset.status]}
</Badge>
```

### Category Mapping

```tsx
const categoryMap = {
  'tool_room_spm': 'Tool Room SPM',
  'cnc_machine': 'CNC Machine',
  'workstation': 'Workstation',
  'material_handling': 'Material Handling Equipment',
};
```

### Date/Time Formatting

```tsx
// Display format
new Date(timestamp).toLocaleString()
// Output: "12/27/2025, 2:30:00 PM"

new Date(timestamp).toLocaleDateString()
// Output: "12/27/2025"

// Relative time (you may need to implement)
const getRelativeTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours} hours ago`;
  return date.toLocaleDateString();
};
```

---

## 🚀 Quick Reference Checklist

When creating a new component or page:

- [ ] Use semantic HTML (h1, h2, h3 hierarchy)
- [ ] Apply min-h-[44px] to all interactive elements
- [ ] Use proper spacing (space-y-4, gap-6)
- [ ] Include loading states
- [ ] Include empty states
- [ ] Add error handling with toast
- [ ] Use status badges with color mapping
- [ ] Ensure mobile responsiveness (flex-col sm:flex-row)
- [ ] Add ARIA labels where needed
- [ ] Use proper button variants
- [ ] Include sr-only text for screen readers
- [ ] Test keyboard navigation
- [ ] Wrap forms in Dialog with Header/Footer
- [ ] Use Label with htmlFor for inputs
- [ ] Apply consistent icon sizes (h-4 w-4)

---

## 🎯 Common Code Snippets

### Quick Dialog Template

```tsx
const [open, setOpen] = useState(false);

<>
  <Button onClick={() => setOpen(true)}>Open Dialog</Button>
  
  <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent className="sm:max-w-[600px]">
      <DialogHeader>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Description</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        {/* Content */}
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
        <Button onClick={handleSubmit}>Submit</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</>
```

### Quick Filter Bar

```tsx
<div className="flex flex-col sm:flex-row gap-4">
  <div className="flex-1 relative">
    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    <Input
      type="search"
      placeholder="Search..."
      className="pl-9"
      value={search}
      onChange={(e) => setSearch(e.target.value)}
    />
  </div>
  <Select value={filter} onValueChange={setFilter}>
    <SelectTrigger className="sm:w-[200px] min-h-[44px]">
      <SelectValue placeholder="Filter" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All</SelectItem>
    </SelectContent>
  </Select>
</div>
```

---

## 📚 Import Statements Reference

```tsx
// UI Components
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Textarea } from '../ui/textarea';
import { Progress } from '../ui/progress';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Checkbox } from '../ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

// Icons (verify existence before use)
import { Plus, Search, Filter, Download, QrCode, Eye, Edit, Trash2, Save, X, Check, CheckCircle, XCircle, AlertCircle, Info, Clock, User, Settings, LogOut, Bell, MoreHorizontal, ChevronRight, ArrowUpDown, ArrowUpIcon, ArrowDownIcon } from 'lucide-react';

// Utilities
import { toast } from 'sonner@2.0.3';
import { useState, useEffect } from 'react';

// Hooks
import { useAuth } from '../../contexts/AuthContext';
import { useAssets } from '../../hooks/useAssets';
import { useMovements } from '../../hooks/useMovements';
import { useAudits } from '../../hooks/useAudits';
```

---

**This template guide should be used as a reference for all new development to ensure UI/UX consistency across the Factory Asset Tracking System.**

**Last Updated**: December 27, 2025
