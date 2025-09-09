var income = (output.temp[parameter]).replace(/[$,]/g, '');
output.temp[parameter] = Math.round(parseFloat(income) * 100) / 100;