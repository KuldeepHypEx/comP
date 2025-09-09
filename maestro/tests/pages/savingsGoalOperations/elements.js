// Create Flow, contribute flow, withdraw flow
output.savingsGoalOperations = {
    create: {
        goalName:  "Goal name: .*",
        goalAmount: "Goal Amount.*",
        savedAmount: "Saved so far.*",
        account: "undefined-pressable",
        continue: "Continue",
        targetGoalDateToggle: "goal-target-date-switch",
        monthlyContribution: "undefined-field-box",
        createButton: "Create",
        addSavedAmount: "add-initial-contribution", 
        savedIn: "Saved In",
    },
    contribute: {
        title: "Contribute to Goal",
        amountToContribute: "Amount to contribute.*",
        account: "addto-account-field-pressable",
        goalAmount: "Goal amount.*",
        savedSoFar: "Saved this month.*",
        leftToSave: "Left to save.*",
        add: "Add|Contribute",
        close: "BackArrow",
    },
    withdraw:{
        spend: "Spend towards your goal.*",
        anotherPurpose: "Use for something else.*",
        withdrawTo: "withdraw-account-field-pressable",
        amountToWithdraw: "undefined-field-box",
        withdrawButton: "Withdraw",
    },
}