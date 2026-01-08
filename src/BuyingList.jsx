import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

function BuyingList() {
    const [newItemName, setNewItemName] = useState('');
    const [buyingItems, setBuyingItems] = useState(null);
    const buyingListCollectionReference = collection(db, 'buyingList');



    useEffect(() => {
        const q = query(buyingListCollectionReference);
        const unsubs = onSnapshot(q,
            snapshot => {
                const itemsArray = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setBuyingItems(itemsArray);
            }, err => console.error("snapshot error: " + err)
        )
        return () => unsubs();
    }, []);

    if (buyingItems == null) {
        return <p>Loading...</p>
    }

    return (
        <>
        <h2>Buying List:</h2>
            {buyingItems.length == 0 ? <div>No items in your buying list...</div> : buyingItems.map(item =>
                <div key={item.id}>
                    <input type="checkbox" id={item.id} checked={item.completed} onChange={async e => {
                        const itemDocRef = doc(buyingListCollectionReference, item.id);
                        updateDoc(itemDocRef, { completed: e.target.checked });
                    }} />
                    <label htmlFor={item.id} style={{ textDecoration: item.completed ? 'line-through' : "none" }}>{item.title}</label>
                    <button onClick={
                        () => {
                            const itemDocRef = doc(buyingListCollectionReference, item.id);
                            deleteDoc(itemDocRef);
                        }
                    }>X</button>
                </div>)}
            <br />
            <hr />
            <h2>Add Item</h2>
            <form onSubmit={async (e) => {
                e.preventDefault();
                addDoc(buyingListCollectionReference, { title: newItemName, completed: false });
            }}>
                <label htmlFor="new-item-name">Item Name:</label>
                <br />
                <input type="text" id="new-item-name" value={newItemName} onChange={e => setNewItemName(e.target.value)} />
                <br />
                <button type="submit">Add Item</button>
            </form>
        </>
    )
}

export default BuyingList;
