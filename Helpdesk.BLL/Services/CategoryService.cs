using Helpdesk.BLL.DTOs.Category;
using Helpdesk.BLL.Interfaces;
using Helpdesk.DAL.Entities;
using Helpdesk.DAL.Interfaces;

namespace Helpdesk.BLL.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly IUnitOfWork _unitOfWork;

        public CategoryService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        // Get all categories
        public async Task<IEnumerable<CategoryResponseDto>> GetAllAsync()
        {
            var categories =
                await _unitOfWork.Categories.GetAllAsync();

            return categories.Select(MapToDto).ToList();
        }

        // Get category by ID
        public async Task<CategoryResponseDto?> GetByIdAsync(int id)
        {
            var category =
                await _unitOfWork.Categories.GetByIdAsync(id);

            if (category == null)
            {
                return null;
            }

            return MapToDto(category);
        }

        // Create category
        public async Task<CategoryResponseDto> CreateAsync(
            CreateCategoryDto dto)
        {
            var name = dto.Name.Trim();

            if (name.Length < 3)
            {
                throw new ArgumentException(
                    "Category name must contain at least 3 characters");
            }

            var existingCategories =
                await _unitOfWork.Categories.FindAsync(
                    c => c.Name == name);

            if (existingCategories.Any())
            {
                throw new InvalidOperationException(
                    "Category already exists");
            }

            var category = new Category
            {
                Name = name,
                Description = dto.Description?.Trim(),
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            await _unitOfWork.Categories.AddAsync(category);

            await _unitOfWork.SaveAsync();

            return MapToDto(category);
        }

        // Update category
        public async Task<bool> UpdateAsync(
            int id, UpdateCategoryDto dto)
        {
            var category =
                await _unitOfWork.Categories.GetByIdAsync(id);

            if (category == null)
            {
                return false;
            }

            var name = dto.Name.Trim();

            if (name.Length < 3)
            {
                throw new ArgumentException(
                    "Category name must contain at least 3 characters");
            }

            var existingCategories =
                await _unitOfWork.Categories.FindAsync(
                    c => c.Name == name && c.Id != id);

            if (existingCategories.Any())
            {
                throw new InvalidOperationException(
                    "Category already exists");
            }

            category.Name = name;
            category.Description = dto.Description?.Trim();

            category.IsActive = dto.IsActive
                ?? throw new ArgumentException(
                    "IsActive status is required");

            _unitOfWork.Categories.Update(category);

            await _unitOfWork.SaveAsync();

            return true;
        }

        // Soft delete category
        public async Task<bool> DeleteAsync(int id)
        {
            var category =
                await _unitOfWork.Categories.GetByIdAsync(id);

            if (category == null)
            {
                return false;
            }

            category.IsActive = false;

            _unitOfWork.Categories.Update(category);

            await _unitOfWork.SaveAsync();

            return true;
        }

        // Entity to DTO mapping
        private static CategoryResponseDto MapToDto(
            Category category)
        {
            return new CategoryResponseDto
            {
                Id = category.Id,
                Name = category.Name,
                Description = category.Description,
                IsActive = category.IsActive,
                CreatedAt = category.CreatedAt
            };
        }
    }
}