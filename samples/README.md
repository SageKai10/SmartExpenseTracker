# Sample Receipts

This folder contains sample receipt images for testing the OCR pipeline.

## How to Use

1. Add your own receipt images here (JPG, PNG, WebP supported)
2. Use the frontend upload feature, or
3. Use curl to test the API:

```bash
curl -X POST http://localhost:3001/api/expenses/upload \
  -F "receipt=@samples/receipt1.jpg"
```

## Tips for Best OCR Results

- Use clear, well-lit images
- Avoid crumpled or wrinkled receipts
- Make sure text is readable
- Thermal receipts fade over time - scan fresh receipts

## Sample Receipt Sources (for testing)

You can use these free resources for sample receipts:
- Take photos of your own receipts
- Generate sample receipts at: https://www.samplewords.com/receipt-template/
