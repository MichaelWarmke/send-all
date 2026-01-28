export type ItemStatus = 'idle' | 'pending' | 'sending' | 'success' | 'error';

export interface Item {
  id: string;
  name: string;
  children?: Item[];
  selected?: boolean;
  status: ItemStatus;
  parentId?: string; // Helpful for tracking parent
  disabled?: boolean;
  disabledReason?: string;
  errorMessage?: string;
}

export const MOCK_ITEMS: Item[] = [
  {
    id: '1',
    name: 'Item 1',
    status: 'idle',
    selected: false,
    children: [
      { id: '1-1', name: 'Item 1.1', status: 'idle', selected: false, parentId: '1' },
      { id: '1-2', name: 'Item 1.2', status: 'idle', selected: false, parentId: '1' }
    ]
  },
  {
    id: '2',
    name: 'Item 2 (Will Fail)',
    status: 'idle',
    selected: false,
    children: []
  },
  {
    id: '3',
    name: 'Item 3 (Validation Error)',
    status: 'idle',
    selected: false,
    disabled: true,
    disabledReason: 'Validation Error',
    children: [
      { id: '3-1', name: 'Item 3.1 (Inherited Disabled)', status: 'idle', selected: false, parentId: '3' }
    ]
  },
  {
    id: '4',
    name: 'Item 4',
    status: 'idle',
    selected: false,
    children: [
       { id: '4-1', name: 'Item 4.1 (Not Synced)', status: 'idle', selected: false, parentId: '4', disabled: true, disabledReason: 'Not Synced' }
    ]
  }
];
