from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Structure for 4 floors x 10 slots
parking_lot = {
    f"Floor-{i+1}": [{"slot": j+1, "occupied": False} for j in range(10)]
    for i in range(4)
}

# Store active tickets with full details
tickets = []

@app.route('/slots', methods=['GET'])
def get_slots():
    return jsonify(parking_lot)

@app.route('/tickets', methods=['GET'])
def get_tickets():
    return jsonify(tickets)

@app.route('/enter', methods=['POST'])
def park_car():
    data = request.get_json()
    car_number = data.get("car_number")

    for floor_name, slots in parking_lot.items():
        for slot in slots:
            if not slot["occupied"]:
                slot["occupied"] = True
                entry_time = datetime.now()
                ticket = {
                    "car_number": car_number,
                    "floor": floor_name,
                    "slot": slot["slot"],
                    "entry_time": entry_time.strftime("%Y-%m-%d %H:%M:%S")
                }
                tickets.append(ticket)
                return jsonify(ticket)
    return jsonify({"message": "Parking Full"}), 400

@app.route('/exit', methods=['POST'])
def exit_car():
    data = request.get_json()
    car_number = data.get("car_number")

    for ticket in tickets:
        if ticket["car_number"] == car_number:
            # Get entry time from string to datetime
            entry_time = datetime.strptime(ticket["entry_time"], "%Y-%m-%d %H:%M:%S")
            exit_time = datetime.now()
            duration = exit_time - entry_time
            hours = max(1, round(duration.total_seconds() / 3600))  # At least 1 hour
            bill = hours * 50  # ₹50/hour

            # Free the slot
            for slot in parking_lot[ticket["floor"]]:
                if slot["slot"] == ticket["slot"]:
                    slot["occupied"] = False
                    break

            # Remove ticket
            tickets.remove(ticket)

            return jsonify({
                "car_number": car_number,
                "floor": ticket["floor"],
                "slot": ticket["slot"],
                "entry_time": ticket["entry_time"],
                "exit_time": exit_time.strftime("%Y-%m-%d %H:%M:%S"),
                "duration": f"{hours} hour(s)",
                "bill": bill
            })
    return jsonify({"message": "Car not found"}), 404

if __name__ == '__main__':
    app.run(debug=True)
