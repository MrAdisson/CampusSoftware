/**
 * Mediator en React : l'état est remonté dans le parent commun (« lifting state up »).
 * Les enfants reçoivent des valeurs et des fonctions, et ne se connaissent pas.
 */
import { useState } from 'react';
import type { Category, Seat } from './seat-picker';

interface FilterProps {
	value: Category;
	onChange: (category: Category) => void;
}
function CategoryFilter({ value, onChange }: FilterProps) {
	return (
		<select value={value} onChange={(e) => onChange(e.target.value as Category)}>
			<option value="gold">Or</option>
			<option value="silver">Argent</option>
		</select>
	);
}

interface MapProps {
	seats: Seat[];
	selection: Seat[];
	onToggle: (seat: Seat) => void;
}
function SeatMap({ seats, selection, onToggle }: MapProps) {
	return seats.map((seat) => (
		<button key={seat.id} aria-pressed={selection.includes(seat)} onClick={() => onToggle(seat)}>
			{seat.id}
		</button>
	));
}

function Counter({ selection }: { selection: Seat[] }) {
	const total = selection.reduce((sum, s) => sum + s.priceCents, 0);
	return <output>{`${selection.length} place(s), ${total / 100} €`}</output>;
}

// #region react
interface Props {
	seats: Seat[];
	onBook: (seatIds: string[]) => void;
	initialSelection?: Seat[];
}

/** Le parent garde l'état et les règles. Les quatre enfants ne se connaissent pas. */
export function SeatPickerScreen({ seats, onBook, initialSelection = [] }: Props) {
	const [category, setCategory] = useState<Category>('gold');
	const [selection, setSelection] = useState(initialSelection);

	const chooseCategory = (next: Category) => {
		setCategory(next);
		setSelection([]); // une réservation = une seule catégorie
	};
	const toggle = (seat: Seat) =>
		setSelection((now) => (now.includes(seat) ? now.filter((s) => s !== seat) : [...now, seat]));

	return (
		<>
			<CategoryFilter value={category} onChange={chooseCategory} />
			<SeatMap seats={seats.filter((s) => s.category === category)} selection={selection} onToggle={toggle} />
			<Counter selection={selection} />
			<button
				className="book"
				disabled={selection.length < 1 || selection.length > 4}
				onClick={() => onBook(selection.map((s) => s.id))}
			>
				Réserver
			</button>
		</>
	);
}
// #endregion react
