import Link from 'next/link';

export default function PaymentPlaceholderPage({ params }: { params: { id: string } }) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
            <h1 className="text-3xl font-black mb-4">Payment Gateway Integration</h1>
            <p className="text-gray-600 mb-8 max-w-md">
                You are booking Room ID: <span className="font-bold">{params.id}</span>
                <br/><br/>
                We are currently integrating our secure payment provider here. Very soon, you'll be able to complete your seamless booking instantly!
            </p>
            <Link href={`/rooms/${params.id}`} className="px-6 py-3 bg-gray-900 text-white font-bold rounded-xl">
                Go Back to Room
            </Link>
        </div>
    );
}
